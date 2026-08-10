import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { calculateSRS, classifyWordStatus } from "@/lib/srs";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { wordId, rating } = body;

    const userId = session.user.id;

    const uv = await prisma.userVocabulary.findUnique({
      where: { userId_wordId: { userId, wordId } },
    });

    if (!uv) {
      return NextResponse.json({ error: "Word not found" }, { status: 404 });
    }

    const srsResult = calculateSRS({
      rating,
      repetitions: uv.repetitions,
      easeFactor: uv.easeFactor,
      interval: uv.interval,
    });

    const newStatus = classifyWordStatus(srsResult.interval, srsResult.repetitions);

    await prisma.userVocabulary.update({
      where: { userId_wordId: { userId, wordId } },
      data: {
        easeFactor: srsResult.easeFactor,
        interval: srsResult.interval,
        repetitions: srsResult.repetitions,
        nextReviewAt: srsResult.nextReviewAt,
        lastReviewedAt: new Date(),
        status: newStatus,
        correctCount: rating >= 2 ? { increment: 1 } : undefined,
        incorrectCount: rating < 2 ? { increment: 1 } : undefined,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Flashcard answer error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
