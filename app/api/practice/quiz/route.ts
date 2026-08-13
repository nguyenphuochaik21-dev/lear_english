import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Question {
  id: string;
  word: string;
  meaning: string;
  phonetic: string;
  options: { text: string; isCorrect: boolean }[];
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

type EnglishLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export async function GET(request: NextRequest) {
  const session = await auth();
  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "10"), 20);
  const level = searchParams.get("level") as EnglishLevel | null;
  const levelEnum = level ? (level.toUpperCase() as EnglishLevel) : undefined;
  const seedParam = searchParams.get("seed");
  // Use seed for stable randomization
  const seedNum = seedParam ? parseInt(seedParam, 10) || 0 : Date.now();

  try {
    // Exclude words user has already completed/answered correctly (REVIEW or MASTERED)
    // Also exclude words they've started learning (LEARNING - they need review not practice)
    let excludedWordIds: string[] = [];
    if (session?.user?.id) {
      const userVocabs = await prisma.userVocabulary.findMany({
        where: {
          userId: session.user.id,
          status: { in: ["LEARNING", "REVIEW", "MASTERED"] },
        },
        select: { wordId: true },
      });
      excludedWordIds = userVocabs.map((uv) => uv.wordId);
    }

    // Build level filter
    const levelsToUse = levelEnum ? [levelEnum] : undefined;

    // Get full pool of words (excluding learned)
    const excludeIds = excludedWordIds.length > 0 ? excludedWordIds : ["__none__"];
    const whereFilter: Record<string, unknown> = { id: { notIn: excludeIds } };
    if (levelsToUse) whereFilter.level = { in: levelsToUse };

    const poolWords = await prisma.vocabularyWord.findMany({
      where: whereFilter,
      select: { id: true, word: true, meaningVi: true, phonetic: true },
      orderBy: [{ frequencyRank: "asc" }],
    });

    if (poolWords.length === 0) {
      // Fallback - use any words
      const allWords = await prisma.vocabularyWord.findMany({
        select: { id: true, word: true, meaningVi: true, phonetic: true },
        orderBy: [{ frequencyRank: "asc" }],
        take: limit * 3,
      });

      if (allWords.length === 0) {
        return NextResponse.json({ questions: [], message: "No words found" });
      }

      const selected = shuffleWithSeed(allWords, seedNum).slice(0, limit);
      const questions = buildQuestions(selected);
      return NextResponse.json({ questions });
    }

    // Pick stable subset using seed
    const selected = shuffleWithSeed(poolWords, seedNum).slice(0, limit);
    const questions = buildQuestions(selected);

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Quiz API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function buildQuestions(words: Array<{ id: string; word: string; meaningVi: string; phonetic: string | null }>): Question[] {
  return words.map((w) => {
    // Pick 3 distinct wrong answers
    const wrongAnswers = shuffleArray(
      words.filter((ow) => ow.id !== w.id).map((ow) => ow.meaningVi)
    ).slice(0, 3);

    // If not enough wrong answers, add generic ones
    while (wrongAnswers.length < 3) {
      wrongAnswers.push("Khác");
    }

    const options = shuffleArray([
      { text: w.meaningVi, isCorrect: true },
      ...wrongAnswers.map((text) => ({ text, isCorrect: false })),
    ]);

    return {
      id: w.id,
      word: w.word,
      meaning: w.meaningVi,
      phonetic: w.phonetic ?? "",
      options,
    };
  });
}

// Seeded pseudo-random shuffle for stable variety
function shuffleWithSeed<T>(array: T[], seed: number): T[] {
  const arr = [...array];
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;

  const random = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
