import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const lesson = await prisma.lesson.findUnique({
      where: { slug },
      include: {
        words: {
          include: {
            word: {
              include: {
                examples: { take: 1, orderBy: { order: "asc" } },
              },
            },
          },
          orderBy: { order: "asc" },
        },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const words = lesson.words
      .filter((lw) => lw.word)
      .map((lw) => ({
        id: lw.word!.id,
        word: lw.word!.word,
        meaningVi: lw.word!.meaningVi,
        phonetic: lw.word!.phonetic ?? "",
        partOfSpeech: lw.word!.partOfSpeech,
        example: lw.word!.examples[0]?.sentence ?? "",
        exampleVi: lw.word!.examples[0]?.translation ?? "",
      }));

    return NextResponse.json({ words });
  } catch (error) {
    console.error("Lesson words API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
