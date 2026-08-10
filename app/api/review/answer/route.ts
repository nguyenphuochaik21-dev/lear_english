import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { calculateSRS, classifyWordStatus, calculateReviewXP } from "@/lib/srs";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { wordId, rating, responseTimeMs } = body;

    if (!wordId || rating === undefined) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const userId = session.user.id;

    // Get current vocabulary state
    const userVocabulary = await prisma.userVocabulary.findUnique({
      where: { userId_wordId: { userId, wordId } },
    });

    if (!userVocabulary) {
      return NextResponse.json({ error: "Word not found" }, { status: 404 });
    }

    // Calculate new SRS values
    const srsResult = calculateSRS({
      rating,
      repetitions: userVocabulary.repetitions,
      easeFactor: userVocabulary.easeFactor,
      interval: userVocabulary.interval,
    });

    const newStatus = classifyWordStatus(srsResult.interval, srsResult.repetitions);
    const wasCorrect = rating >= 2;
    const xpEarned = calculateReviewXP(rating, srsResult.interval, responseTimeMs);

    // Update UserVocabulary
    await prisma.userVocabulary.update({
      where: { userId_wordId: { userId, wordId } },
      data: {
        easeFactor: srsResult.easeFactor,
        interval: srsResult.interval,
        repetitions: srsResult.repetitions,
        nextReviewAt: srsResult.nextReviewAt,
        lastReviewedAt: new Date(),
        status: newStatus,
        correctCount: wasCorrect
          ? { increment: 1 }
          : userVocabulary.correctCount,
        incorrectCount: !wasCorrect
          ? { increment: 1 }
          : userVocabulary.incorrectCount,
      },
    });

    // Log review
    await prisma.reviewLog.create({
      data: {
        userId,
        wordId,
        rating,
        previousInterval: userVocabulary.interval,
        newInterval: srsResult.interval,
        wasCorrect,
        responseTimeMs: responseTimeMs || null,
      },
    });

    // Update XP
    await prisma.user.update({
      where: { id: userId },
      data: { xp: { increment: xpEarned } },
    });

    // Update daily progress
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await prisma.dailyProgress.upsert({
      where: { userId_date: { userId, date: today } },
      update: {
        reviewsCompleted: { increment: 1 },
        xpEarned: { increment: xpEarned },
        correctCount: wasCorrect ? { increment: 1 } : undefined,
        incorrectCount: !wasCorrect ? { increment: 1 } : undefined,
      },
      create: {
        userId,
        date: today,
        reviewsCompleted: 1,
        xpEarned,
        correctCount: wasCorrect ? 1 : 0,
        incorrectCount: !wasCorrect ? 1 : 0,
      },
    });

    // Update streak
    await updateStreak(userId);

    return NextResponse.json({ success: true, xpEarned, nextReviewAt: srsResult.nextReviewAt });
  } catch (error) {
    console.error("Review answer error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

async function updateStreak(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const streak = await prisma.learningStreak.findUnique({
    where: { userId },
  });

  if (!streak) {
    await prisma.learningStreak.create({
      data: {
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastStudyDate: today,
      },
    });
    return;
  }

  const lastDate = streak.lastStudyDate
    ? new Date(streak.lastStudyDate)
    : null;
  lastDate?.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (lastDate && lastDate.getTime() === today.getTime()) {
    // Already studied today
    return;
  }

  let newStreak = 1;
  if (lastDate && lastDate.getTime() === yesterday.getTime()) {
    // Consecutive day - increase streak
    newStreak = streak.currentStreak + 1;
  }

  await prisma.learningStreak.update({
    where: { userId },
    data: {
      currentStreak: newStreak,
      longestStreak: Math.max(streak.longestStreak, newStreak),
      lastStudyDate: today,
    },
  });
}
