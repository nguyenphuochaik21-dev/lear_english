import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Volume2,
  Bookmark,
  BookmarkCheck,
  Repeat2,
  Star,
  BookOpen,
} from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const word = await prisma.vocabularyWord.findUnique({
    where: { slug },
    select: { word: true, meaningVi: true },
  });
  if (!word) return { title: "Không tìm thấy" };
  return {
    title: `${word.word} - ${word.meaningVi}`,
    description: `Học từ ${word.word} (${word.meaningVi}) trên EngLearn`,
  };
}

export default async function WordDetailPage({ params }: Props) {
  const { slug } = await params;
  const session = await auth();

  const word = await prisma.vocabularyWord.findUnique({
    where: { slug },
    include: {
      category: true,
      examples: { orderBy: { order: "asc" } },
    },
  });

  if (!word) notFound();

  let userVocabulary = null;
  if (session?.user?.id) {
    userVocabulary = await prisma.userVocabulary.findUnique({
      where: { userId_wordId: { userId: session.user.id, wordId: word.id } },
    });
  }

  const statusColors: Record<string, string> = {
    NEW: "bg-blue-500",
    LEARNING: "bg-orange-500",
    REVIEW: "bg-yellow-500",
    MASTERED: "bg-green-500",
  };

  const statusLabels: Record<string, string> = {
    NEW: "Mới",
    LEARNING: "Đang học",
    REVIEW: "Cần ôn",
    MASTERED: "Đã thuộc",
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Back */}
        <Link href="/dictionary">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Quay lại từ điển
          </Button>
        </Link>

        {/* Main Card */}
        <Card className="mb-6">
          <CardContent className="pt-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-4xl font-bold mb-1">{word.word}</h1>
                <p className="text-lg text-muted-foreground font-mono">
                  {word.phonetic || "—"}
                </p>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  // TTS would be handled client-side
                }}
                className="shrink-0"
                aria-label="Phát âm"
              >
                <Volume2 className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              <Badge variant="outline">{word.partOfSpeech}</Badge>
              <Badge
              >
                {word.category.nameVi}
              </Badge>
              <Badge variant="secondary">{word.level}</Badge>
              {userVocabulary && (
                <Badge
                  className={`${statusColors[userVocabulary.status]} text-white border-0`}
                >
                  {statusLabels[userVocabulary.status]}
                </Badge>
              )}
            </div>

            <div className="mb-6">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Nghĩa tiếng Việt
              </h2>
              <p className="text-xl">{word.meaningVi}</p>
            </div>

            {/* Synonyms & Antonyms */}
            {(word.synonyms || word.antonyms) && (
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                {word.synonyms && (
                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">
                      Từ đồng nghĩa
                    </h3>
                    <div className="flex flex-wrap gap-1">
                      {word.synonyms.split(",").map((s) => (
                        <Badge key={s} variant="secondary" className="text-xs">
                          {s.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {word.antonyms && (
                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">
                      Từ trái nghĩa
                    </h3>
                    <div className="flex flex-wrap gap-1">
                      {word.antonyms.split(",").map((s) => (
                        <Badge key={s} variant="outline" className="text-xs">
                          {s.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button className="flex-1" asChild>
                <Link href={`/learn?word=${word.slug}`}>
                  <BookOpen className="w-4 h-4 mr-2" />
                  Học từ này
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={`/flashcards?word=${word.slug}`}>
                  <Repeat2 className="w-4 h-4 mr-2" />
                  Flashcard
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Example Sentences */}
        {word.examples.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">Ví dụ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {word.examples.map((ex, i) => (
                <div key={ex.id}>
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary mt-0.5">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-base italic mb-1">"{ex.sentence}"</p>
                      <p className="text-sm text-muted-foreground">{ex.translation}</p>
                    </div>
                  </div>
                  {i < word.examples.length - 1 && <Separator className="mt-6" />}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* SRS Stats */}
        {userVocabulary && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tiến độ học tập</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Số lần nhớ", value: userVocabulary.repetitions },
                  { label: "Khoảng cách", value: `${userVocabulary.interval} ngày` },
                  { label: "Đúng", value: userVocabulary.correctCount },
                  { label: "Sai", value: userVocabulary.incorrectCount },
                ].map((item) => (
                  <div key={item.label} className="text-center">
                    <div className="text-2xl font-bold">{item.value}</div>
                    <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
                  </div>
                ))}
              </div>
              {userVocabulary.nextReviewAt && (
                <p className="text-center text-sm text-muted-foreground mt-4">
                  Ôn tập tiếp vào:{" "}
                  <strong>
                    {new Date(userVocabulary.nextReviewAt).toLocaleDateString("vi-VN", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                  </strong>
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
