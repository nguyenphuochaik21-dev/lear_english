import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface FillQuestion {
  id: string;
  word: string;
  sentence: string;
  answer: string;
  phonetic: string;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "10"), 20);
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

    const questions: FillQuestion[] = words
      .filter((w) => w.word.length > 2)
      .map((w) => {
        const example = w.examples[0]?.sentence ?? `Use the word "${w.word}" in a sentence.`;
        const blankSentence = example.replace(
          new RegExp(`\\b${w.word}\\b`, "gi"),
          "______"
        );

        return {
          id: w.id,
          word: w.word,
          sentence: blankSentence !== example ? blankSentence : `Complete: ______ = "${w.meaningVi}"`,
          answer: w.word,
          phonetic: w.phonetic ?? "",
        };
      });

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Fill API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
