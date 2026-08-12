import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface OrderQuestion {
  id: string;
  originalSentence: string;
  shuffledWords: string[];
  correctOrder: string[];
  translation: string;
  word: string;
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
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "8"), 15);
  const level = searchParams.get("level");

  try {
    const words = await prisma.vocabularyWord.findMany({
      where: level ? { level: level.toUpperCase() as "A1" | "A2" | "B1" | "B2" | "C1" | "C2" } : undefined,
      include: {
        examples: { take: 1 },
      },
      take: limit,
      orderBy: [{ frequencyRank: "asc" }],
    });

    if (words.length === 0) {
      return NextResponse.json({ questions: [], message: "No words found" });
    }

    const questions: OrderQuestion[] = words
      .filter((w) => {
        const sentence = w.examples[0]?.sentence;
        return sentence && sentence.split(" ").length >= 3 && sentence.split(" ").length <= 10;
      })
      .map((w) => {
        const example = w.examples[0]!;
        const words_list = example.sentence.split(" ");
        const shuffled = shuffleArray(words_list);

        return {
          id: w.id,
          originalSentence: example.sentence,
          shuffledWords: shuffled,
          correctOrder: words_list,
          translation: example.translation,
          word: w.word,
        };
      });

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Order API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
