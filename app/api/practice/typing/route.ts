import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface TypingQuestion {
  id: string;
  word: string;
  meaning: string;
  phonetic: string;
  hint?: string;
}

export async function GET(request: NextRequest) {
  const session = await auth();
  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "10"), 20);
  const level = searchParams.get("level");
  const seedParam = searchParams.get("seed");
  const seedNum = seedParam ? parseInt(seedParam, 10) || 0 : Date.now();

  try {
    let excludedIds: string[] = [];
    if (session?.user?.id) {
      const userVocabs = await prisma.userVocabulary.findMany({
        where: {
          userId: session.user.id,
          status: { in: ["LEARNING", "REVIEW", "MASTERED"] },
        },
        select: { wordId: true },
      });
      excludedIds = userVocabs.map((uv) => uv.wordId);
    }

    const whereFilter: Record<string, unknown> = {
      id: { notIn: excludedIds.length > 0 ? excludedIds : ["__none__"] },
    };
    if (level) whereFilter.level = level.toUpperCase();

    let poolWords = await prisma.vocabularyWord.findMany({
      where: whereFilter,
      select: {
        id: true,
        word: true,
        meaningVi: true,
        phonetic: true,
      },
      orderBy: [{ frequencyRank: "asc" }],
    });

    if (poolWords.length === 0) {
      poolWords = await prisma.vocabularyWord.findMany({
        select: {
          id: true,
          word: true,
          meaningVi: true,
          phonetic: true,
        },
        orderBy: [{ frequencyRank: "asc" }],
        take: limit * 3,
      });
    }

    if (poolWords.length === 0) {
      return NextResponse.json({ questions: [], message: "No words found" });
    }

    const selected = shuffleWithSeed(poolWords, seedNum).slice(0, limit);

    const questions: TypingQuestion[] = selected.map((w) => ({
      id: w.id,
      word: w.word,
      meaning: w.meaningVi,
      phonetic: w.phonetic ?? "",
      hint: w.word.length > 4 ? w.word[0].toUpperCase() + "_".repeat(w.word.length - 1) : undefined,
    }));

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Typing API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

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
