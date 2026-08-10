import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraduationCap, Monitor, BookOpen, Star, ChevronRight } from "lucide-react";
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-primary" />
            Bài học
          </h1>
          <p className="text-muted-foreground mt-1">
            Chọn bài học phù hợp với trình độ của bạn
          </p>
        </div>

        <Tabs defaultValue="common" className="mb-8">
          <TabsList>
            <TabsTrigger value="common" className="gap-2">
              <BookOpen className="w-4 h-4" />
              Từ vựng thông dụng
            </TabsTrigger>
            <TabsTrigger value="it" className="gap-2">
              <Monitor className="w-4 h-4" />
              Tiếng Anh IT
            </TabsTrigger>
          </TabsList>

          <TabsContent value="common" className="mt-6">
            {/* Group by level */}
            {["A1", "A2", "B1", "B2", "C1", "C2"].map((level) => {
              const lessons = commonLessons.filter((l) => l.level === level);
              if (lessons.length === 0) return null;
              return (
                <div key={level} className="mb-8">
                  <div className="flex items-center gap-3 mb-4">
                    <span
                      className="px-3 py-1 rounded-lg font-bold text-white text-sm"
                      style={{ backgroundColor: LEVEL_COLORS[level] }}
                    >
                      {level}
                    </span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {lessons.map((lesson) => {
                      const progress = userProgress[lesson.id];
                      const isCompleted = progress?.status === "COMPLETED";
                      return (
                        <Link key={lesson.id} href={`/lessons/${lesson.slug}`}>
                          <Card
                            className={`hover:shadow-md hover:border-primary/30 transition-all cursor-pointer h-full ${
                              isCompleted ? "border-green-500/30 bg-green-500/5" : ""
                            }`}
                          >
                            <CardHeader className="pb-2">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                  <div
                                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                                    style={{
                                      backgroundColor: `${lesson.category?.color ?? "#6366f1"}20`,
                                    }}
                                  >
                                    <BookOpen
                                      className="w-4 h-4"
                                      style={{ color: lesson.category?.color ?? "#6366f1" }}
                                    />
                                  </div>
                                  <div>
                                    <CardTitle className="text-base">
                                      {lesson.titleVi ?? lesson.title}
                                    </CardTitle>
                                    <p className="text-xs text-muted-foreground">
                                      {lesson._count.words} từ vựng
                                    </p>
                                  </div>
                                </div>
                                {isCompleted && (
                                  <Badge className="bg-green-500 text-white border-0">
                                    ✓ Hoàn thành
                                  </Badge>
                                )}
                              </div>
                            </CardHeader>
                            <CardContent>
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                                {lesson.description ?? ""}
                              </p>
                              {progress && (
                                <div className="space-y-1">
                                  <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>Tiến độ</span>
                                    <span>{progress.progress}%</span>
                                  </div>
                                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-primary transition-all"
                                      style={{ width: `${progress.progress}%` }}
                                    />
                                  </div>
                                </div>
                              )}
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

          <TabsContent value="it" className="mt-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {itLessons.map((lesson) => {
                const progress = userProgress[lesson.id];
                const isCompleted = progress?.status === "COMPLETED";
                return (
                  <Link key={lesson.id} href={`/lessons/${lesson.slug}`}>
                    <Card
                      className={`hover:shadow-md hover:border-primary/30 transition-all cursor-pointer h-full ${
                        isCompleted ? "border-green-500/30 bg-green-500/5" : ""
                      }`}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center"
                            >
                              <Monitor className="w-4 h-4 text-blue-500" />
                            </div>
                            <div>
                              <CardTitle className="text-base">
                                {lesson.titleVi ?? lesson.title}
                              </CardTitle>
                              <p className="text-xs text-muted-foreground">
                                {lesson._count.words} từ vựng • {lesson.level}
                              </p>
                            </div>
                          </div>
                          {isCompleted && (
                            <Badge className="bg-green-500 text-white border-0">
                              ✓
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {lesson.description ?? ""}
                        </p>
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
