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

  // Get words the user has ANY interaction with (learned, learning, review, mastered)
  // Only completely new words should be returned
  const existingWordIds = await prisma.userVocabulary.findMany({
    where: { userId },
    select: { wordId: true },
  });
  const existingIds = existingWordIds.map((w) => w.wordId);

  // Get new words for this session (limit to daily goal)
  // Exclude already-seen words completely
  const whereClause: Record<string, unknown> = {
    id: { notIn: existingIds.length > 0 ? existingIds : ["__none__"] },
  };

  // Match user's level or lower
  const recommendedLevels = getRecommendedLevels(user?.level ?? "A1");
  if (recommendedLevels.length > 0) {
    whereClause.level = { in: recommendedLevels };
  }

  const words = await prisma.vocabularyWord.findMany({
    where: whereClause,
    include: {
      examples: { take: 1, orderBy: { order: "asc" } },
      category: { select: { nameVi: true } },
    },
    take: WORDS_PER_SESSION,
    orderBy: { frequencyRank: "asc" },
  });

  // If still not enough, get words from any level (excluding already seen)
  let fallbackWords: typeof words = [];
  if (words.length < WORDS_PER_SESSION) {
    const excludeIds = [...existingIds, ...words.map((w) => w.id)];
    fallbackWords = await prisma.vocabularyWord.findMany({
      where: {
        id: { notIn: excludeIds.length > 0 ? excludeIds : ["__none__"] },
      },
      include: {
        examples: { take: 1, orderBy: { order: "asc" } },
        category: { select: { nameVi: true } },
      },
      take: WORDS_PER_SESSION - words.length,
      orderBy: { frequencyRank: "asc" },
    });
  }

  const allWords = [...words, ...fallbackWords];

  return NextResponse.json({
    words: allWords.map((w) => ({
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
  if (idx === -1) return ["A1", "A2"];
  // Return user's level and one level below
  return levels.slice(Math.max(0, idx - 1), idx + 2);
}
