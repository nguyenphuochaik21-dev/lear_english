import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  Brain,
  Flame,
  Target,
  Zap,
  Trophy,
  ArrowRight,
  Repeat2,
  Layers,
  TrendingUp,
  Star,
} from "lucide-react";
import Link from "next/link";

async function getUserStats(userId: string) {
  const [
    streak,
    userWords,
    todayProgress,
    recentLessons,
    upcomingReviews,
  ] = await Promise.all([
    prisma.learningStreak.findUnique({ where: { userId } }),
    prisma.userVocabulary.findMany({
      where: { userId },
      select: { status: true },
    }),
    prisma.dailyProgress.findFirst({
      where: { userId, date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
    }),
    prisma.userLesson.findMany({
      where: { userId, status: "COMPLETED" },
      include: { lesson: { select: { title: true, titleVi: true, level: true } } },
      orderBy: { completedAt: "desc" },
      take: 3,
    }),
    prisma.userVocabulary.findMany({
      where: {
        userId,
        OR: [
          { nextReviewAt: { lte: new Date(Date.now() + 24 * 60 * 60 * 1000) } },
          { status: "NEW" },
          { status: "LEARNING" },
        ],
      },
      take: 10,
      include: {
        word: { select: { word: true, meaningVi: true } },
      },
    }),
  ]);

  const wordStats = {
    total: userWords.length,
    new: userWords.filter((w) => w.status === "NEW").length,
    learning: userWords.filter((w) => w.status === "LEARNING").length,
    review: userWords.filter((w) => w.status === "REVIEW").length,
    mastered: userWords.filter((w) => w.status === "MASTERED").length,
  };

  const todayStats = {
    wordsLearned: todayProgress?.wordsLearned ?? 0,
    reviewsCompleted: todayProgress?.reviewsCompleted ?? 0,
    xpEarned: todayProgress?.xpEarned ?? 0,
    minutesStudied: todayProgress?.minutesStudied ?? 0,
  };

  return { streak, wordStats, todayStats, recentLessons, upcomingReviews };
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");

  const { streak, wordStats, todayStats, recentLessons, upcomingReviews } =
    await getUserStats(session.user.id!);

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, level: true, xp: true, settings: { select: { dailyGoal: true } } },
  });

  const dailyGoal = user?.settings?.dailyGoal ?? 10;
  const dailyProgress = Math.min((todayStats.wordsLearned / dailyGoal) * 100, 100);

  const levelXP = (user?.xp ?? 0) % 1000;
  const levelProgress = (levelXP / 1000) * 100;
  const currentLevel = Math.floor((user?.xp ?? 0) / 1000) + 1;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">
            Xin chào, {user?.name?.split(" ")[0] ?? "bạn"}! 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Hãy tiếp tục hành trình học tiếng Anh của bạn hôm nay
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Streak */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <Flame className="w-5 h-5 text-orange-500" />
                <Badge variant="secondary" className="text-xs">
                  🔥 Streak
                </Badge>
              </div>
              <div className="text-2xl font-bold">{streak?.currentStreak ?? 0} ngày</div>
              <p className="text-xs text-muted-foreground mt-1">
                Kỷ lục: {streak?.longestStreak ?? 0} ngày
              </p>
            </CardContent>
          </Card>

          {/* XP */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <Zap className="w-5 h-5 text-yellow-500" />
                <Badge variant="secondary" className="text-xs">
                  Cấp {currentLevel}
                </Badge>
              </div>
              <div className="text-2xl font-bold">{user?.xp ?? 0} XP</div>
              <Progress value={levelProgress} className="h-1.5 mt-2" />
            </CardContent>
          </Card>

          {/* Today's Progress */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <Target className="w-5 h-5 text-primary" />
                <Badge variant="secondary" className="text-xs">
                  Hôm nay
                </Badge>
              </div>
              <div className="text-2xl font-bold">{todayStats.wordsLearned}/{dailyGoal} từ</div>
              <Progress value={dailyProgress} className="h-1.5 mt-2" />
            </CardContent>
          </Card>

          {/* Reviews Due */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <Repeat2 className="w-5 h-5 text-blue-500" />
                <Badge variant="secondary" className="text-xs">
                  Cần ôn
                </Badge>
              </div>
              <div className="text-2xl font-bold">
                {upcomingReviews.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {todayStats.reviewsCompleted} đã ôn hôm nay
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Learn New Words */}
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Học từ mới</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Bắt đầu học {dailyGoal} từ mới phù hợp với trình độ {user?.level ?? "A1"} của bạn.
              </p>
              <div className="flex items-center gap-3">
                <Button asChild size="lg" className="flex-1">
                  <Link href="/learn">
                    Bắt đầu học
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/lessons">Xem bài học</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Review Due */}
          <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-transparent">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-500" />
                <CardTitle className="text-lg">Ôn tập</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Bạn có <strong>{upcomingReviews.length}</strong> từ cần ôn tập. Đừng để quên nhé!
              </p>
              <div className="flex items-center gap-3">
                <Button
                  variant="default"
                  size="lg"
                  className="flex-1 bg-blue-500 hover:bg-blue-600"
                  asChild
                  disabled={upcomingReviews.length === 0}
                >
                  <Link href="/review">
                    Ôn tập ngay
                    <Repeat2 className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/flashcards">Flashcards</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Vocabulary Stats */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Từ vựng của tôi</CardTitle>
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Từ mới", value: wordStats.new, color: "bg-blue-500", icon: Star },
                { label: "Đang học", value: wordStats.learning, color: "bg-orange-500", icon: Layers },
                { label: "Cần ôn", value: wordStats.review, color: "bg-yellow-500", icon: Repeat2 },
                { label: "Đã thuộc", value: wordStats.mastered, color: "bg-green-500", icon: Trophy },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-sm flex-1">{item.label}</span>
                  <span className="text-sm font-bold">{item.value}</span>
                </div>
              ))}
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Tổng cộng</span>
                  <span className="font-bold">{wordStats.total} từ</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Reviews */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Cần ôn tập</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/review">Xem tất cả</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {upcomingReviews.length === 0 ? (
                <div className="text-center py-8">
                  <Repeat2 className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Không có từ nào cần ôn tập
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Hãy học thêm từ mới nào!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingReviews.slice(0, 5).map((uv) => (
                    <div key={uv.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {uv.word.word}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {uv.word.meaningVi}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Lessons */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Bài học gần đây</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/my-lessons">Tất cả</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {recentLessons.length === 0 ? (
                <div className="text-center py-8">
                  <Layers className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Chưa hoàn thành bài học nào
                  </p>
                  <Button variant="link" asChild className="mt-2">
                    <Link href="/lessons">Khám phá bài học</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentLessons.map((ul) => (
                    <div key={ul.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                        <Trophy className="w-4 h-4 text-green-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {ul.lesson.titleVi ?? ul.lesson.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Hoàn thành • {ul.lesson.level}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
