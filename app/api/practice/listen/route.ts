import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ListenQuestion {
  id: string;
  word: string;
  phonetic: string;
  correctAnswer: string;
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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "10"), 20);
  const level = searchParams.get("level");

  try {
    const whereClause: Record<string, unknown> = {};
    if (level) {
      whereClause.level = level.toUpperCase();
    }

    const words = await prisma.vocabularyWord.findMany({
      where: Object.keys(whereClause).length > 0 ? whereClause : undefined,
      select: {
        id: true,
        word: true,
        meaningVi: true,
        phonetic: true,
      },
      take: limit,
      orderBy: [{ frequencyRank: "asc" }],
    });

    if (words.length === 0) {
      return NextResponse.json({ questions: [], message: "No words found" });
    }

    const questions: ListenQuestion[] = words.map((w) => {
      const wrongAnswers = words
        .filter((ow) => ow.id !== w.id)
        .map((ow) => ow.word)
        .slice(0, 3);

      const options = shuffleArray([
        { text: w.word, isCorrect: true },
        ...wrongAnswers.map((text) => ({ text, isCorrect: false })),
      ]);

      return {
        id: w.id,
        word: w.word,
        phonetic: w.phonetic ?? "",
        correctAnswer: w.word,
        options,
      };
    });

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Listen API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
