import { NextRequest, NextResponse } from "next/server";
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

    const questions: TypingQuestion[] = words.map((w) => ({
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
