import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface MatchPair {
  id: string;
  english: string;
  vietnamese: string;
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
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "8"), 12);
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
      },
      take: limit,
      orderBy: [{ frequencyRank: "asc" }],
    });

    if (words.length < 4) {
      return NextResponse.json({ pairs: [], message: "Not enough words" });
    }

    const pairs: MatchPair[] = words.map((w) => ({
      id: w.id,
      english: w.word,
      vietnamese: w.meaningVi,
    }));

    return NextResponse.json({ pairs });
  } catch (error) {
    console.error("Match API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
