import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3,
  Flame,
  Trophy,
  Zap,
  TrendingUp,
  Target,
  BookOpen,
  Repeat2,
  Star,
  Calendar,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tiến độ học tập" };

const LEVEL_COLORS = ["#22c55e", "#10b981", "#f59e0b", "#f97316", "#ef4444", "#6366f1"];

async function getProgressData(userId: string) {
  const [
    user,
    streak,
    userWords,
    dailyProgress,
    achievements,
    weeklyData,
  ] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { xp: true, level: true, name: true, createdAt: true },
    }),
    prisma.learningStreak.findUnique({ where: { userId } }),
    prisma.userVocabulary.groupBy({
      by: ["status"],
      where: { userId },
      _count: { status: true },
    }),
    prisma.dailyProgress.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 30,
    }),
    prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
    }),
    prisma.dailyProgress.findMany({
      where: {
        userId,
        date: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { date: "asc" },
    }),
  ]);

  const wordStats = {
    total: userWords.reduce((sum, g) => sum + g._count.status, 0),
    new: userWords.find((g) => g.status === "NEW")?._count.status ?? 0,
    learning: userWords.find((g) => g.status === "LEARNING")?._count.status ?? 0,
    review: userWords.find((g) => g.status === "REVIEW")?._count.status ?? 0,
    mastered: userWords.find((g) => g.status === "MASTERED")?._count.status ?? 0,
  };

  const masteryPercent =
    wordStats.total > 0
      ? Math.round((wordStats.mastered / wordStats.total) * 100)
      : 0;

  const weeklyChart = weeklyData.map((d) => ({
    date: new Date(d.date).toLocaleDateString("vi-VN", { weekday: "short", day: "numeric" }),
    words: d.wordsLearned,
    reviews: d.reviewsCompleted,
    xp: d.xpEarned,
  }));

  const pieData = [
    { name: "Mới", value: wordStats.new, color: "#3b82f6" },
    { name: "Đang học", value: wordStats.learning, color: "#f97316" },
    { name: "Cần ôn", value: wordStats.review, color: "#eab308" },
    { name: "Đã thuộc", value: wordStats.mastered, color: "#22c55e" },
  ].filter((d) => d.value > 0);

  return {
    user,
    streak,
    wordStats,
    dailyProgress,
    achievements,
    weeklyChart,
    pieData,
    masteryPercent,
  };
}

export default async function ProgressPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");

  const { user, streak, wordStats, weeklyChart, pieData, masteryPercent, achievements } =
    await getProgressData(session.user.id!);

  const currentLevel = Math.floor((user?.xp ?? 0) / 1000) + 1;
  const levelXP = (user?.xp ?? 0) % 1000;
  const levelProgress = (levelXP / 1000) * 100;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-primary" />
            Tiến độ học tập
          </h1>
          <p className="text-muted-foreground mt-1">
            Theo dõi hành trình học tiếng Anh của bạn
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-3">
                <Flame className="w-5 h-5 text-orange-500" />
                <span className="text-sm text-muted-foreground">Streak</span>
              </div>
              <div className="text-3xl font-bold">{streak?.currentStreak ?? 0}</div>
              <p className="text-xs text-muted-foreground">ngày liên tiếp</p>
              <div className="mt-2 flex items-center gap-1">
                <span className="text-xs text-muted-foreground">Kỷ lục:</span>
                <span className="text-xs font-bold">{streak?.longestStreak ?? 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-5 h-5 text-yellow-500" />
                <span className="text-sm text-muted-foreground">XP</span>
              </div>
              <div className="text-3xl font-bold">{user?.xp ?? 0}</div>
              <p className="text-xs text-muted-foreground">tổng XP kiếm được</p>
              <Progress value={levelProgress} className="h-1.5 mt-2" />
              <p className="text-xs text-muted-foreground mt-1">Cấp {currentLevel}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="w-5 h-5 text-primary" />
                <span className="text-sm text-muted-foreground">Từ vựng</span>
              </div>
              <div className="text-3xl font-bold">{wordStats.total}</div>
              <p className="text-xs text-muted-foreground">từ đã học</p>
              <Progress value={masteryPercent} className="h-1.5 mt-2" />
              <p className="text-xs text-muted-foreground mt-1">{masteryPercent}% đã thuộc</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-3">
                <Repeat2 className="w-5 h-5 text-blue-500" />
                <span className="text-sm text-muted-foreground">Lượt ôn</span>
              </div>
              <div className="text-3xl font-bold">
                {wordStats.review + wordStats.learning + wordStats.mastered}
              </div>
              <p className="text-xs text-muted-foreground">lượt ôn tập</p>
              <p className="text-xs text-muted-foreground mt-1">
                {streak?.lastStudyDate
                  ? `Lần cuối: ${new Date(streak.lastStudyDate).toLocaleDateString("vi-VN")}`
                  : "Chưa ôn tập"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Weekly Chart - Simple Bar */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Hoạt động 7 ngày qua
              </CardTitle>
            </CardHeader>
            <CardContent>
              {weeklyChart.length > 0 ? (
                <div className="flex items-end justify-between gap-2 h-48">
                  {weeklyChart.map((day, i) => {
                    const maxXp = Math.max(...weeklyChart.map((d) => d.xp), 1);
                    const height = (day.xp / maxXp) * 100;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full flex items-end justify-center" style={{ height: "160px" }}>
                          <div
                            className="w-8 rounded-t-md bg-primary/80 transition-all"
                            style={{ height: `${Math.max(height, 4)}%` }}
                            title={`${day.xp} XP`}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{day.date}</span>
                        <span className="text-xs font-medium">{day.xp} XP</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                  Chưa có dữ liệu trong 7 ngày qua
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pie Chart - Simple */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Phân bố từ vựng</CardTitle>
            </CardHeader>
            <CardContent>
              {pieData.length > 0 ? (
                <>
                  {/* Simple horizontal bars */}
                  <div className="space-y-3">
                    {pieData.map((item) => (
                      <div key={item.name}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            <span>{item.name}</span>
                          </div>
                          <span className="font-medium">{item.value}</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${(item.value / wordStats.total) * 100}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                  Chưa học từ nào
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Achievements */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              Thành tựu ({achievements.length} đã đạt)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {achievements.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Bạn chưa đạt được thành tựu nào. Hãy tiếp tục học tập!
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {achievements.map((ua) => (
                  <div
                    key={ua.id}
                    className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:shadow-sm transition-shadow"
                  >
                    <div className="text-2xl">{ua.achievement.icon}</div>
                    <div>
                      <p className="text-sm font-medium">{ua.achievement.nameVi}</p>
                      <p className="text-xs text-muted-foreground">{ua.achievement.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
