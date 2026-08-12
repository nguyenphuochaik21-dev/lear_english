import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { VocabularyWord } from "@/lib/generated/prisma/client";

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

  try {
    // Get user's learned word IDs if logged in
    let learnedWordIds: string[] = [];
    if (session?.user?.id) {
      const userVocabs = await prisma.userVocabulary.findMany({
        where: { userId: session.user.id, status: { in: ["LEARNING", "REVIEW"] } },
        select: { wordId: true },
      });
      learnedWordIds = userVocabs.map((uv) => uv.wordId);
    }

    // Determine base filter
    const baseFilter = levelEnum ? { level: levelEnum } : {};
    const learnedFilter = learnedWordIds.length > 0 ? { id: { in: learnedWordIds } } : {};

    // Fetch words from DB
    const words = await prisma.vocabularyWord.findMany({
      where: { ...baseFilter, ...learnedFilter },
      select: {
        id: true,
        word: true,
        meaningVi: true,
        phonetic: true,
      },
      take: limit,
      orderBy: [{ frequencyRank: "asc" }],
    });

    // If not enough words, get more regardless of learned status
    let allWords = words;
    if (words.length < limit) {
      const excludeIds = words.map((w) => w.id);
      const moreWords = await prisma.vocabularyWord.findMany({
        where: {
          id: { notIn: excludeIds },
          ...(levelEnum ? { level: levelEnum } : {}),
        },
        select: {
          id: true,
          word: true,
          meaningVi: true,
          phonetic: true,
        },
        take: limit - words.length,
        orderBy: [{ frequencyRank: "asc" }],
      });
      allWords = [...words, ...moreWords];
    }

    if (allWords.length === 0) {
      return NextResponse.json({ questions: [], message: "No words found" });
    }

    // Build questions
    const questions: Question[] = allWords.map((w) => {
      const wrongAnswers = allWords
        .filter((ow) => ow.id !== w.id)
        .map((ow) => ow.meaningVi)
        .slice(0, 3);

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

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Quiz API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
