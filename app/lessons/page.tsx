import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraduationCap, Monitor, BookOpen, Star, ChevronRight, Sparkles, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Bài học" };

const LEVEL_COLORS: Record<string, string> = {
  A1: "#22c55e",
  A2: "#10b981",
  B1: "#f59e0b",
  B2: "#f97316",
  C1: "#ef4444",
  C2: "#6366f1",
};

async function getLessons(userId?: string) {
  const [commonLessons, itLessons] = await Promise.all([
    prisma.lesson.findMany({
      where: { isPublic: true, isIT: false },
      include: {
        category: { select: { name: true, nameVi: true, color: true } },
        _count: { select: { words: true } },
      },
      orderBy: [{ level: "asc" }, { order: "asc" }],
    }),
    prisma.lesson.findMany({
      where: { isPublic: true, isIT: true },
      include: {
        category: { select: { name: true, nameVi: true, color: true } },
        _count: { select: { words: true } },
      },
      orderBy: [{ order: "asc" }],
    }),
  ]);

  let userProgress: Record<string, { status: string; progress: number }> = {};
  if (userId) {
    const progress = await prisma.userLesson.findMany({
      where: { userId, lesson: { isPublic: true } },
      select: { lessonId: true, status: true, progress: true },
    });
    userProgress = Object.fromEntries(
      progress.map((p) => [p.lessonId, { status: p.status, progress: p.progress }])
    );
  }

  return { commonLessons, itLessons, userProgress };
}

export default async function LessonsPage() {
  const session = await auth();
  const { commonLessons, itLessons, userProgress } = await getLessons(session?.user?.id);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <Badge variant="outline" className="mb-4 bg-primary/5 text-primary border-primary/20">
            <Sparkles className="w-3 h-3 mr-1" />
            Khám phá
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            Bài học
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Chọn bài học phù hợp với trình độ của bạn
          </p>
        </div>

        <Tabs defaultValue="common" className="mb-8">
          <TabsList className="h-12 p-1 bg-muted/50 rounded-xl">
            <TabsTrigger value="common" className="gap-2 px-6 h-10 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm font-medium">
              <BookOpen className="w-4 h-4" />
              Từ vựng thông dụng
            </TabsTrigger>
            <TabsTrigger value="it" className="gap-2 px-6 h-10 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm font-medium">
              <Monitor className="w-4 h-4" />
              Tiếng Anh IT
            </TabsTrigger>
          </TabsList>

          <TabsContent value="common" className="mt-8">
            {["A1", "A2", "B1", "B2", "C1", "C2"].map((level) => {
              const lessons = commonLessons.filter((l) => l.level === level);
              if (lessons.length === 0) return null;
              return (
                <div key={level} className="mb-10">
                  <div className="flex items-center gap-4 mb-6">
                    <span
                      className="px-4 py-2 rounded-xl font-bold text-white text-sm shadow-lg"
                      style={{ backgroundColor: LEVEL_COLORS[level] }}
                    >
                      {level}
                    </span>
                    <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent" />
                    <Badge variant="outline" className="bg-muted/50">
                      {lessons.length} bài học
                    </Badge>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {lessons.map((lesson) => {
                      const progress = userProgress[lesson.id];
                      const isCompleted = progress?.status === "COMPLETED";
                      const wordCount = lesson._count.words;
                      return (
                        <Link key={lesson.id} href={`/lessons/${lesson.slug}`}>
                          <Card
                            className={`group relative overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300 h-full cursor-pointer ${
                              isCompleted ? "border-green-500/30 bg-gradient-to-br from-green-500/5 to-transparent" : "card-gradient"
                            }`}
                          >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-transparent to-primary/5 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
                            <CardHeader className="pb-2 relative">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                  <div
                                    className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md"
                                    style={{
                                      backgroundColor: `${lesson.category?.color ?? "#6366f1"}20`,
                                    }}
                                  >
                                    <BookOpen
                                      className="w-6 h-6"
                                      style={{ color: lesson.category?.color ?? "#6366f1" }}
                                    />
                                  </div>
                                  <div>
                                    <CardTitle className="text-base group-hover:text-primary transition-colors">
                                      {lesson.titleVi ?? lesson.title}
                                    </CardTitle>
                                    <p className="text-sm text-muted-foreground">
                                      {wordCount} từ vựng
                                    </p>
                                  </div>
                                </div>
                                {isCompleted && (
                                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                                    <CheckCircle2 className="w-5 h-5 text-white" />
                                  </div>
                                )}
                              </div>
                            </CardHeader>
                            <CardContent>
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                                {lesson.description ?? ""}
                              </p>
                              {progress && !isCompleted && (
                                <div className="space-y-2">
                                  <div className="flex justify-between text-xs">
                                    <span className="text-muted-foreground">Tiến độ</span>
                                    <span className="font-medium">{progress.progress}%</span>
                                  </div>
                                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-gradient-to-r from-primary to-primary/70 transition-all"
                                      style={{ width: `${progress.progress}%` }}
                                    />
                                  </div>
                                </div>
                              )}
                              <div className="flex items-center justify-end mt-3 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                Bắt đầu học
                                <ChevronRight className="w-4 h-4 ml-1" />
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </TabsContent>

          <TabsContent value="it" className="mt-8">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {itLessons.map((lesson) => {
                const progress = userProgress[lesson.id];
                const isCompleted = progress?.status === "COMPLETED";
                return (
                  <Link key={lesson.id} href={`/lessons/${lesson.slug}`}>
                    <Card
                      className={`group relative overflow-hidden hover:shadow-lg hover:border-blue-500/20 transition-all duration-300 h-full cursor-pointer ${
                        isCompleted ? "border-green-500/30 bg-gradient-to-br from-green-500/5 to-transparent" : "card-gradient"
                      }`}
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-transparent to-blue-500/5 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
                      <CardHeader className="pb-2 relative">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md">
                              <Monitor className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <CardTitle className="text-base group-hover:text-blue-600 transition-colors">
                                {lesson.titleVi ?? lesson.title}
                              </CardTitle>
                              <p className="text-sm text-muted-foreground">
                                {lesson._count.words} từ • {lesson.level}
                              </p>
                            </div>
                          </div>
                          {isCompleted && (
                            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                              <CheckCircle2 className="w-5 h-5 text-white" />
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {lesson.description ?? ""}
                        </p>
                        <div className="flex items-center justify-end mt-3 text-blue-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                          Bắt đầu học
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
