import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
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
  ChevronRight,
  Sparkles,
  Clock,
  CheckCircle2,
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
    <div className="min-h-screen bg-background">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-6xl pb-24 md:pb-8">
        {/* Welcome Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
              <Sparkles className="w-3 h-3 mr-1" />
              Chào mừng quay trở lại
            </Badge>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Xin chào, {user?.name?.split(" ")[0] ?? "bạn"}! 👋
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Hãy tiếp tục hành trình học tiếng Anh của bạn hôm nay
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Streak */}
          <Card className="card-gradient card-interactive relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent" />
            <CardContent className="pt-6 relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center">
                  <Flame className="w-6 h-6 text-orange-500" />
                </div>
                <Badge variant="secondary" className="text-xs bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                  🔥 Streak
                </Badge>
              </div>
              <div className="text-3xl font-bold mb-1">{streak?.currentStreak ?? 0}</div>
              <p className="text-sm text-muted-foreground">ngày liên tiếp</p>
              <div className="mt-3 pt-3 border-t border-border/50">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Trophy className="w-3 h-3" />
                  Kỷ lục: {streak?.longestStreak ?? 0} ngày
                </div>
              </div>
            </CardContent>
          </Card>

          {/* XP */}
          <Card className="card-gradient card-interactive relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent" />
            <CardContent className="pt-6 relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-yellow-500/10 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-yellow-500" />
                </div>
                <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                  Cấp {currentLevel}
                </Badge>
              </div>
              <div className="text-3xl font-bold mb-1">{user?.xp ?? 0}</div>
              <p className="text-sm text-muted-foreground">XP tổng cộng</p>
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Cấp tiếp theo</span>
                  <span className="font-medium">{1000 - levelXP} XP</span>
                </div>
                <Progress value={levelProgress} className="h-2 bg-yellow-100 dark:bg-yellow-900/30" />
              </div>
            </CardContent>
          </Card>

          {/* Today's Progress */}
          <Card className="card-gradient card-interactive relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
            <CardContent className="pt-6 relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <Badge variant="secondary" className="text-xs bg-primary/10 text-primary">
                  Hôm nay
                </Badge>
              </div>
              <div className="text-3xl font-bold mb-1">{todayStats.wordsLearned}/{dailyGoal}</div>
              <p className="text-sm text-muted-foreground">từ đã học</p>
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Mục tiêu</span>
                  <span className="font-medium">{Math.round(dailyProgress)}%</span>
                </div>
                <Progress value={dailyProgress} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {/* Reviews Due */}
          <Card className="card-gradient card-interactive relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
            <CardContent className="pt-6 relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                  <Repeat2 className="w-6 h-6 text-blue-500" />
                </div>
                <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  Cần ôn
                </Badge>
              </div>
              <div className="text-3xl font-bold mb-1">{upcomingReviews.length}</div>
              <p className="text-sm text-muted-foreground">từ cần ôn tập</p>
              <div className="mt-3 pt-3 border-t border-border/50">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  {todayStats.reviewsCompleted} đã ôn hôm nay
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Learn New Words */}
          <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 via-background to-transparent">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <CardHeader className="relative">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-lg">
                  <BookOpen className="w-7 h-7 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">Học từ mới</CardTitle>
                  <p className="text-sm text-muted-foreground">Mỗi ngày tiến bộ hơn</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative">
              <p className="text-muted-foreground mb-6">
                Bắt đầu học <span className="font-semibold text-foreground">{dailyGoal} từ mới</span> phù hợp với trình độ {user?.level ?? "A1"} của bạn.
              </p>
              <div className="flex gap-3">
                <Button size="lg" className="flex-1 btn-gradient shadow-lg btn-glow font-semibold" asChild>
                  <Link href="/learn">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Bắt đầu học
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link href="/lessons">Xem bài học</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Review Due */}
          <Card className="relative overflow-hidden border-blue-500/20 bg-gradient-to-br from-blue-500/5 via-background to-transparent">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <CardHeader className="relative">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                  <Brain className="w-7 h-7 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">Ôn tập</CardTitle>
                  <p className="text-sm text-muted-foreground">Giữ vững kiến thức</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative">
              <p className="text-muted-foreground mb-6">
                Bạn có <span className="font-semibold text-foreground">{upcomingReviews.length} từ</span> cần ôn tập. Đừng để quên nhé!
              </p>
              <div className="flex gap-3">
                <Button
                  size="lg"
                  className="flex-1 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg font-semibold"
                  asChild
                  disabled={upcomingReviews.length === 0}
                >
                  <Link href="/review">
                    <Repeat2 className="w-4 h-4 mr-2" />
                    Ôn tập ngay
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link href="/flashcards">Flashcards</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Vocabulary Stats */}
          <Card className="card-gradient">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Từ vựng của tôi</CardTitle>
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Từ mới", value: wordStats.new, color: "bg-blue-500", icon: Star },
                { label: "Đang học", value: wordStats.learning, color: "bg-orange-500", icon: Layers },
                { label: "Cần ôn", value: wordStats.review, color: "bg-yellow-500", icon: Repeat2 },
                { label: "Đã thuộc", value: wordStats.mastered, color: "bg-green-500", icon: Trophy },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-sm flex-1 font-medium">{item.label}</span>
                  <span className="text-sm font-bold">{item.value}</span>
                </div>
              ))}
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
                  <span className="text-muted-foreground font-medium">Tổng cộng</span>
                  <span className="font-bold text-lg">{wordStats.total} từ</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Reviews */}
          <Card className="card-gradient">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Cần ôn tập</CardTitle>
                <Button variant="ghost" size="sm" className="text-primary" asChild>
                  <Link href="/review">Xem tất cả <ChevronRight className="w-4 h-4 ml-1" /></Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {upcomingReviews.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-green-500" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Không có từ nào cần ôn tập
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Hãy học thêm từ mới nào!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingReviews.slice(0, 5).map((uv, index) => (
                    <Link
                      key={uv.id}
                      href={`/words/${uv.word.word.toLowerCase()}`}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold group-hover:text-primary transition-colors">
                          {uv.word.word}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {uv.word.meaningVi}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Lessons */}
          <Card className="card-gradient">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Bài học gần đây</CardTitle>
                <Button variant="ghost" size="sm" className="text-primary" asChild>
                  <Link href="/my-lessons">Tất cả <ChevronRight className="w-4 h-4 ml-1" /></Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {recentLessons.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Layers className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Chưa hoàn thành bài học nào
                  </p>
                  <Button variant="link" asChild className="text-primary">
                    <Link href="/lessons">Khám phá bài học</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentLessons.map((ul) => (
                    <Link
                      key={ul.id}
                      href={`/lessons/${ul.lesson.title?.toLowerCase().replace(/\s+/g, "-")}`}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                        <Trophy className="w-5 h-5 text-green-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold group-hover:text-primary transition-colors truncate">
                          {ul.lesson.titleVi ?? ul.lesson.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <CheckCircle2 className="w-3 h-3 text-green-500" />
                          Hoàn thành • {ul.lesson.level}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </Link>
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
