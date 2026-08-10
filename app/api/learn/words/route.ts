import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const WORDS_PER_SESSION = 10;

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ words: [] }, { status: 401 });
  }

  const userId = session.user.id;

  // Get user settings for level and daily goal
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { level: true },
  });

  // Get words the user hasn't started learning yet
  const existingWordIds = await prisma.userVocabulary.findMany({
    where: { userId },
    select: { wordId: true },
  });
  const existingIds = existingWordIds.map((w) => w.wordId);

  // Get new words for this session (limit to daily goal)
  const words = await prisma.vocabularyWord.findMany({
    where: {
      id: { notIn: existingIds },
      // Match user's level or lower
      level: { in: getRecommendedLevels(user?.level ?? "A1") as any },
    },
    include: {
      examples: { take: 1, orderBy: { order: "asc" } },
      category: { select: { nameVi: true } },
    },
    take: WORDS_PER_SESSION,
    orderBy: { frequencyRank: "asc" },
  });

  return NextResponse.json({
    words: words.map((w) => ({
      id: w.id,
      word: w.word,
      meaningVi: w.meaningVi,
      phonetic: w.phonetic,
      partOfSpeech: w.partOfSpeech,
      example: w.examples[0]?.sentence || "",
      exampleVi: w.examples[0]?.translation || "",
      category: w.category.nameVi,
    })),
  });
}

function getRecommendedLevels(userLevel: string): string[] {
  const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const idx = levels.indexOf(userLevel);
  // Return user's level and one level below
  return levels.slice(Math.max(0, idx - 1), idx + 2);
}
