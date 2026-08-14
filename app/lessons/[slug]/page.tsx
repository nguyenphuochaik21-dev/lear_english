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
  Sparkles,
  ChevronRight,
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

  const totalWords = lesson.words.filter((lw) => lw.word).length;
  const isCompleted = userProgress?.status === "COMPLETED";

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back */}
        <Link href="/lessons">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2 rounded-xl hover:bg-muted">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại
          </Button>
        </Link>

        {/* Header */}
        <Card className="mb-6 card-gradient relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
          <CardContent className="pt-8 relative">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge
                    style={{
                      backgroundColor: `${lesson.category?.color ?? "#6366f1"}20`,
                      color: lesson.category?.color ?? "#6366f1",
                      border: "none",
                    }}
                    className="font-medium"
                  >
                    {lesson.category?.nameVi ?? lesson.category?.name ?? "General"}
                  </Badge>
                  <Badge variant="outline">{lesson.level}</Badge>
                  {lesson.isIT && (
                    <Badge variant="secondary">IT</Badge>
                  )}
                  {isCompleted && (
                    <Badge className="bg-green-500 text-white border-0">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Hoàn thành
                    </Badge>
                  )}
                </div>
                <h1 className="text-3xl font-bold mb-2">
                  {lesson.titleVi ?? lesson.title}
                </h1>
                <p className="text-muted-foreground text-lg">
                  {lesson.description}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-lg">{totalWords}</p>
                  <p className="text-xs text-muted-foreground">từ vựng</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="font-bold text-lg">~{Math.ceil(totalWords / 5)}</p>
                  <p className="text-xs text-muted-foreground">phút</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <Layers className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="font-bold text-lg">{lesson.level}</p>
                  <p className="text-xs text-muted-foreground">cấp độ</p>
                </div>
              </div>
            </div>

            {/* Progress */}
            {userProgress && (
              <div className="mb-6 p-4 rounded-xl bg-muted/50">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Tiến độ của bạn</span>
                  <span className="font-bold">{userProgress.progress}%</span>
                </div>
                <Progress value={userProgress.progress} className="h-2" />
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button size="lg" className="flex-1 btn-gradient shadow-lg font-semibold" asChild>
                <Link href={`/lessons/${lesson.slug}/learn`}>
                  <PlayCircle className="w-5 h-5 mr-2" />
                  {isCompleted ? "Học lại" : "Bắt đầu học"}
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-xl" asChild>
                <Link href={`/flashcards?lesson=${lesson.slug}`}>
                  <Layers className="w-5 h-5 mr-2" />
                  Flashcards
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Word List */}
        <Card className="card-gradient">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-primary" />
              </div>
              Danh sách từ vựng ({totalWords})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {totalWords === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-muted-foreground" />
                </div>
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
                    className="flex items-center gap-3 p-4 rounded-xl border hover:bg-muted/50 hover:border-primary/20 transition-all group"
                  >
                    <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold group-hover:text-primary transition-colors">{lw.word!.word}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {lw.word!.meaningVi}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono shrink-0">
                      {lw.word!.phonetic || "—"}
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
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
