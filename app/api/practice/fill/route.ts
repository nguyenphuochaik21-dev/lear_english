import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface FillQuestion {
  id: string;
  word: string;
  sentence: string;
  answer: string;
  phonetic: string;
  meaning: string;
}

export async function GET(request: NextRequest) {
  const session = await auth();
  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "10"), 20);
  const level = searchParams.get("level");
  const seedParam = searchParams.get("seed");
  const seedNum = seedParam ? parseInt(seedParam, 10) || 0 : Date.now();

  try {
    // Exclude words user has completed/started learning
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

    const poolWords = await prisma.vocabularyWord.findMany({
      where: whereFilter,
      include: { examples: { take: 1 } },
      orderBy: [{ frequencyRank: "asc" }],
    });

    let finalWords = poolWords;

    if (finalWords.length === 0) {
      // fallback - all words
      finalWords = await prisma.vocabularyWord.findMany({
        include: { examples: { take: 1 } },
        orderBy: [{ frequencyRank: "asc" }],
        take: limit * 3,
      });
    }

    if (finalWords.length === 0) {
      return NextResponse.json({ questions: [], message: "No words found" });
    }

    // Use only words with examples
    const withExamples = finalWords.filter((w) => w.examples[0]?.sentence);
    const selected = shuffleWithSeed(withExamples, seedNum).slice(0, limit);

    const questions: FillQuestion[] = selected.map((w) => {
      const example = w.examples[0]?.sentence ?? `Use the word "${w.word}" in a sentence.`;
      const blankSentence = example.replace(
        new RegExp(`\\b${escapeRegex(w.word)}\\b`, "gi"),
        "______"
      );

      return {
        id: w.id,
        word: w.word,
        sentence: blankSentence !== example ? blankSentence : `Complete the sentence using the right word. (${w.meaningVi})`,
        answer: w.word,
        phonetic: w.phonetic ?? "",
        meaning: w.meaningVi,
      };
    });

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Fill API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
