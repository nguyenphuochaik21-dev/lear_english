import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  UserCircle,
  Trophy,
  Flame,
  Zap,
  BookOpen,
  Star,
  Target,
  Calendar,
} from "lucide-react";
import { initials } from "@/lib/utils";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");

  const [user, streak, stats] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: { settings: true, streak: true },
    }),
    prisma.learningStreak.findUnique({ where: { userId: session.user.id } }),
    prisma.userVocabulary.groupBy({
      by: ["status"],
      where: { userId: session.user.id },
      _count: { status: true },
    }),
  ]);

  const totalWords = stats.reduce((sum, s) => sum + s._count.status, 0);
  const masteredWords = stats.find((s) => s.status === "MASTERED")?._count.status ?? 0;
  const currentLevel = Math.floor((user?.xp ?? 0) / 1000) + 1;
  const levelXP = (user?.xp ?? 0) % 1000;
  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("vi-VN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "—";

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="pt-8">
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="w-20 h-20">
                <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                  {initials(user?.name ?? "")}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold">{user?.name ?? "—"}</h1>
                <p className="text-muted-foreground">{user?.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline">{user?.level ?? "A1"}</Badge>
                  <Badge variant="secondary">Cấp {currentLevel}</Badge>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {
                  icon: Zap,
                  value: `${user?.xp ?? 0}`,
                  label: "Tổng XP",
                  color: "text-yellow-500",
                  bg: "bg-yellow-500/10",
                },
                {
                  icon: Flame,
                  value: `${streak?.currentStreak ?? 0}`,
                  label: "Streak",
                  color: "text-orange-500",
                  bg: "bg-orange-500/10",
                },
                {
                  icon: BookOpen,
                  value: `${totalWords}`,
                  label: "Từ đã học",
                  color: "text-primary",
                  bg: "bg-primary/10",
                },
                {
                  icon: Trophy,
                  value: `${masteredWords}`,
                  label: "Từ đã thuộc",
                  color: "text-green-500",
                  bg: "bg-green-500/10",
                },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <div
                    className={`w-12 h-12 mx-auto rounded-xl ${item.bg} flex items-center justify-center mb-2`}
                  >
                    <item.icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <div className="text-xl font-bold">{item.value}</div>
                  <div className="text-xs text-muted-foreground">{item.label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Details */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Thông tin tài khoản
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "Ngày tham gia", value: joinedDate },
                { label: "Trình độ tiếng Anh", value: user?.level ?? "A1" },
                {
                  label: "Mục tiêu hằng ngày",
                  value: `${user?.settings?.dailyGoal ?? 10} từ`,
                },
                {
                  label: "Mục đích học",
                  value:
                    user?.settings?.learningPurpose === "toàn diện"
                      ? "Học toàn diện"
                      : user?.settings?.learningPurpose ?? "—",
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b last:border-0">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Streak Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="w-4 h-4" />
                Kỷ lục Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 rounded-xl bg-orange-500/10">
                  <div className="text-3xl font-bold text-orange-500">
                    {streak?.currentStreak ?? 0}
                  </div>
                  <p className="text-sm text-muted-foreground">Streak hiện tại</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-yellow-500/10">
                  <div className="text-3xl font-bold text-yellow-500">
                    {streak?.longestStreak ?? 0}
                  </div>
                  <p className="text-sm text-muted-foreground">Kỷ lục cao nhất</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
