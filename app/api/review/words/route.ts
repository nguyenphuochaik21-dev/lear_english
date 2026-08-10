import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ words: [] }, { status: 401 });
  }

  const now = new Date();
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  // Get words due for review (overdue + due today + some learning words)
  const words = await prisma.userVocabulary.findMany({
    where: {
      userId: session.user.id,
      OR: [
        { nextReviewAt: { lte: todayEnd } },
        { status: "NEW" },
        { status: "LEARNING" },
      ],
    },
    include: {
      word: {
        include: {
          examples: { take: 1, orderBy: { order: "asc" } },
        },
      },
    },
    take: 30, // Limit to 30 words per session
    orderBy: [
      // Priority: overdue first, then by nextReviewAt
      { nextReviewAt: "asc" },
    ],
  });

  // Filter out words with no nextReview (new words) at the end
  const sorted = words.sort((a, b) => {
    if (!a.nextReviewAt && !b.nextReviewAt) return 0;
    if (!a.nextReviewAt) return 1;
    if (!b.nextReviewAt) return -1;
    return new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime();
  });

  return NextResponse.json({
    words: sorted.map((uv) => ({
      id: uv.word.id,
      word: uv.word.word,
      meaningVi: uv.word.meaningVi,
      phonetic: uv.word.phonetic,
      partOfSpeech: uv.word.partOfSpeech,
      examples: uv.word.examples,
      status: uv.status,
      easeFactor: uv.easeFactor,
      interval: uv.interval,
      repetitions: uv.repetitions,
    })),
  });
}
