import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  BookOpen,
  PlayCircle,
  CheckCircle2,
  Clock,
  Layers,
} from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lesson = await prisma.lesson.findUnique({
    where: { slug },
    select: { title: true, titleVi: true, description: true },
  });
  if (!lesson) return { title: "Không tìm thấy" };
  return {
    title: lesson.titleVi ?? lesson.title,
    description: lesson.description ?? undefined,
  };
}

export default async function LessonDetailPage({ params }: Props) {
  const { slug } = await params;
  const session = await auth();

  const lesson = await prisma.lesson.findUnique({
    where: { slug },
    include: {
      category: { select: { name: true, nameVi: true, color: true } },
      words: {
        include: {
          word: {
            select: { id: true, word: true, meaningVi: true, phonetic: true, slug: true },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!lesson) notFound();

  let userProgress = null;
  if (session?.user?.id) {
    userProgress = await prisma.userLesson.findUnique({
      where: {
        userId_lessonId: {
          userId: session.user.id,
          lessonId: lesson.id,
        },
      },
    });
  }

  const totalWords = lesson.words.length;
  const isCompleted = userProgress?.status === "COMPLETED";

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back */}
        <Link href="/lessons">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Quay lại bài học
          </Button>
        </Link>

        {/* Header */}
        <Card className="mb-6">
          <CardContent className="pt-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge
                    style={{
                      backgroundColor: `${lesson.category?.color ?? "#6366f1"}20`,
                      color: lesson.category?.color ?? "#6366f1",
                      border: "none",
                    }}
                  >
                    {lesson.category?.nameVi ?? lesson.category?.name ?? "General"}
                  </Badge>
                  <Badge variant="outline">{lesson.level}</Badge>
                  {lesson.isIT && (
                    <Badge variant="secondary">IT</Badge>
                  )}
                </div>
                <h1 className="text-3xl font-bold mb-2">
                  {lesson.titleVi ?? lesson.title}
                </h1>
                <p className="text-muted-foreground">
                  {lesson.description}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                <span className="font-medium">{totalWords} từ vựng</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" />
                <span className="font-medium">~{Math.ceil(totalWords / 5)} phút</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-green-500" />
                <span className="font-medium">{lesson.level}</span>
              </div>
            </div>

            {/* Progress */}
            {userProgress && (
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Tiến độ</span>
                  <span className="font-medium">{userProgress.progress}%</span>
                </div>
                <Progress value={userProgress.progress} className="h-2" />
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button size="lg" className="flex-1" asChild>
                <Link href={`/lessons/${lesson.slug}/learn`}>
                  <PlayCircle className="w-5 h-5 mr-2" />
                  {isCompleted ? "Học lại" : "Bắt đầu học"}
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href={`/flashcards?lesson=${lesson.slug}`}>
                  <Layers className="w-5 h-5 mr-2" />
                  Flashcards
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Word List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Danh sách từ vựng ({totalWords})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {totalWords === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  Bài học này chưa có từ vựng nào.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-3">
                {lesson.words.filter((lw) => lw.word).map((lw, index) => (
                  <Link
                    key={lw.id}
                    href={`/words/${lw.word!.slug}`}
                    className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{lw.word!.word}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {lw.word!.meaningVi}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono shrink-0">
                      {lw.word!.phonetic || "—"}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
