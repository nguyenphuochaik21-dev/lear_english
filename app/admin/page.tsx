import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Users,
  BookOpen,
  GraduationCap,
  BarChart3,
  TrendingUp,
  ArrowUp,
  Clock,
} from "lucide-react";

async function getAdminStats() {
  const [
    totalUsers,
    totalWords,
    totalLessons,
    totalCategories,
    recentUsers,
    dailyStats,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.vocabularyWord.count(),
    prisma.lesson.count(),
    prisma.vocabularyCategory.count(),
    prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.dailyProgress.aggregate({
      where: { date: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      _sum: { wordsLearned: true, reviewsCompleted: true, xpEarned: true },
    }),
  ]);

  return {
    totalUsers,
    totalWords,
    totalLessons,
    totalCategories,
    recentUsers,
    weeklyWords: dailyStats._sum.wordsLearned ?? 0,
    weeklyReviews: dailyStats._sum.reviewsCompleted ?? 0,
    weeklyXP: dailyStats._sum.xpEarned ?? 0,
  };
}

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const stats = await getAdminStats();

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex items-center gap-2 mb-8">
          <Shield className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: "Người dùng",
              value: stats.totalUsers,
              icon: Users,
              color: "text-blue-500",
              bgColor: "bg-blue-500/10",
            },
            {
              label: "Từ vựng",
              value: stats.totalWords,
              icon: BookOpen,
              color: "text-primary",
              bgColor: "bg-primary/10",
            },
            {
              label: "Bài học",
              value: stats.totalLessons,
              icon: GraduationCap,
              color: "text-green-500",
              bgColor: "bg-green-500/10",
            },
            {
              label: "Danh mục",
              value: stats.totalCategories,
              icon: BarChart3,
              color: "text-orange-500",
              bgColor: "bg-orange-500/10",
            },
          ].map((item) => (
            <Card key={item.label}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg ${item.bgColor} flex items-center justify-center`}>
                    <item.icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                </div>
                <div className="text-3xl font-bold">{item.value.toLocaleString("vi-VN")}</div>
                <p className="text-sm text-muted-foreground">{item.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Weekly Activity */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Hoạt động 7 ngày qua
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Từ học mới", value: stats.weeklyWords, color: "text-primary" },
                { label: "Lượt ôn tập", value: stats.weeklyReviews, color: "text-blue-500" },
                { label: "XP kiếm được", value: stats.weeklyXP, color: "text-yellow-500" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className={`font-bold ${item.color}`}>
                    {item.value.toLocaleString("vi-VN")}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Users */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Người dùng mới
                </span>
                <a href="/admin/users" className="text-sm text-primary hover:underline font-normal">
                  Xem tất cả →
                </a>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.recentUsers.length === 0 ? (
                <p className="text-sm text-muted-foreground">Chưa có người dùng nào</p>
              ) : (
                <div className="space-y-3">
                  {stats.recentUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <p className="text-sm font-medium">{user.name ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                          {user.role}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { href: "/admin/users", label: "Quản lý người dùng", icon: Users },
            { href: "/admin/words", label: "Quản lý từ vựng", icon: BookOpen },
            { href: "/admin/lessons", label: "Quản lý bài học", icon: GraduationCap },
            { href: "/admin/categories", label: "Quản lý danh mục", icon: BarChart3 },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 p-4 rounded-xl border bg-card hover:shadow-md hover:border-primary/30 transition-all"
            >
              <link.icon className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">{link.label}</span>
              <ArrowUp className="w-4 h-4 text-muted-foreground ml-auto rotate-45" />
            </a>
          ))}
        </div>
      </main>
    </div>
  );
}
