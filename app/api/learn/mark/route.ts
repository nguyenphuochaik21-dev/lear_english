import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { calculateNewWordXP } from "@/lib/srs";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { wordId } = body;

    const userId = session.user.id;
    const xpEarned = calculateNewWordXP();

    // Check if already exists
    const existing = await prisma.userVocabulary.findUnique({
      where: { userId_wordId: { userId, wordId } },
    });

    if (!existing) {
      // Create new UserVocabulary record
      await prisma.userVocabulary.create({
        data: {
          userId,
          wordId,
          status: "NEW",
          nextReviewAt: new Date(),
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
          wordsLearned: { increment: 1 },
          xpEarned: { increment: xpEarned },
        },
        create: {
          userId,
          date: today,
          wordsLearned: 1,
          xpEarned,
        },
      });
    }

    return NextResponse.json({ success: true, xpEarned });
  } catch (error) {
    console.error("Learn mark error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
