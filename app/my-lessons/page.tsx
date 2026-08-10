import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BookMarked, BookOpen, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Bài học của tôi" };

async function getMyLessons(userId: string) {
  return prisma.userLesson.findMany({
    where: { userId },
    include: {
      lesson: {
        include: {
          category: { select: { nameVi: true, color: true } },
          _count: { select: { words: true } },
        },
      },
    },
    orderBy: { completedAt: "desc" },
  });
}

export default async function MyLessonsPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");

  const myLessons = await getMyLessons(session.user.id!);

  const inProgress = myLessons.filter((l) => l.status === "IN_PROGRESS");
  const completed = myLessons.filter((l) => l.status === "COMPLETED");
  const totalProgress = completed.length;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BookMarked className="w-8 h-8 text-primary" />
            Bài học của tôi
          </h1>
          <p className="text-muted-foreground mt-1">
            {totalProgress} bài đã hoàn thành
          </p>
        </div>

        {myLessons.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <BookOpen className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
              <h2 className="text-lg font-medium mb-2">Chưa có bài học nào</h2>
              <p className="text-muted-foreground text-sm mb-6">
                Bắt đầu học từ danh sách bài học
              </p>
              <Link href="/lessons">
                <button className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity">
                  Xem bài học
                </button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {inProgress.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-4">Đang học ({inProgress.length})</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {inProgress.map((ul) => (
                    <Link key={ul.id} href={`/lessons/${ul.lesson.slug}`}>
                      <Card className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer">
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-semibold">
                                {ul.lesson.titleVi ?? ul.lesson.title}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                {ul.lesson._count.words} từ • {ul.lesson.level}
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span>Tiến độ</span>
                              <span>{ul.progress}%</span>
                            </div>
                            <Progress value={ul.progress} className="h-2" />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {completed.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-4">
                  Đã hoàn thành ({completed.length})
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {completed.map((ul) => (
                    <Link key={ul.id} href={`/lessons/${ul.lesson.slug}`}>
                      <Card className="hover:shadow-md transition-all cursor-pointer border-green-500/20 bg-green-500/5">
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold">
                                {ul.lesson.titleVi ?? ul.lesson.title}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                {ul.lesson._count.words} từ • {ul.lesson.level}
                              </p>
                              <p className="text-xs text-green-600 mt-1">
                                Hoàn thành: {ul.completedAt ? new Date(ul.completedAt).toLocaleDateString("vi-VN") : ""}
                              </p>
                            </div>
                            <Badge className="bg-green-500 text-white border-0">✓</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
