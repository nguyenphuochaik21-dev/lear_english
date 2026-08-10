import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ words: [] }, { status: 401 });
  }

  const userId = session.user.id;

  // Get words user is learning (not yet mastered)
  const words = await prisma.userVocabulary.findMany({
    where: {
      userId,
      status: { not: "MASTERED" },
    },
    include: {
      word: {
        include: {
          examples: { take: 1, orderBy: { order: "asc" } },
        },
      },
    },
    take: 20,
    orderBy: [
      { nextReviewAt: "asc" },
      { createdAt: "asc" },
    ],
  });

  // Also include some new words if user has less than 10 learning
  if (words.length < 10) {
    const newWords = await prisma.userVocabulary.findMany({
      where: {
        userId,
        status: "NEW",
      },
      include: {
        word: {
          include: {
            examples: { take: 1, orderBy: { order: "asc" } },
          },
        },
      },
      take: 10 - words.length,
      orderBy: { createdAt: "asc" },
    });
    words.push(...newWords);
  }

  return NextResponse.json({
    words: words.map((uv) => ({
      id: uv.word.id,
      word: uv.word.word,
      meaningVi: uv.word.meaningVi,
      phonetic: uv.word.phonetic,
      partOfSpeech: uv.word.partOfSpeech,
      examples: uv.word.examples,
    })),
  });
}
