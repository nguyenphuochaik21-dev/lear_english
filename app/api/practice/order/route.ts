import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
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

export async function GET(request: NextRequest) {
  const session = await auth();
  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "8"), 15);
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
      include: { examples: { take: 1 } },
      orderBy: [{ frequencyRank: "asc" }],
    });

    if (poolWords.length === 0) {
      poolWords = await prisma.vocabularyWord.findMany({
        include: { examples: { take: 1 } },
        orderBy: [{ frequencyRank: "asc" }],
        take: limit * 3,
      });
    }

    if (poolWords.length === 0) {
      return NextResponse.json({ questions: [], message: "No words found" });
    }

    const validWords = poolWords.filter((w) => {
      const sentence = w.examples[0]?.sentence;
      if (!sentence) return false;
      const wc = sentence.split(" ").length;
      return wc >= 3 && wc <= 12;
    });

    const selected = shuffleWithSeed(validWords, seedNum).slice(0, limit);

    const questions: OrderQuestion[] = selected.map((w) => {
      const example = w.examples[0]!;
      const wordsList = example.sentence.split(" ");
      const shuffled = shuffleWithSeed(wordsList, seedNum + w.id.charCodeAt(0));

      return {
        id: w.id,
        originalSentence: example.sentence,
        shuffledWords: shuffled,
        correctOrder: wordsList,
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
