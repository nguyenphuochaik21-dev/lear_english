import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dumbbell,
  Target,
  BookOpen,
  CheckCircle2,
  Type,
  MousePointer2,
  ListOrdered,
  Headphones,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Luyện tập" };

const PRACTICE_TYPES = [
  {
    id: "quiz",
    name: "Trắc nghiệm",
    nameVi: "Chọn đáp án đúng",
    description: "Chọn nghĩa tiếng Việt của từ tiếng Anh",
    icon: CheckCircle2,
    color: "#6366f1",
    level: "A1",
  },
  {
    id: "fill",
    name: "Điền khuyết",
    nameVi: "Điền từ còn thiếu",
    description: "Điền từ còn thiếu vào câu hoàn chỉnh",
    icon: Type,
    color: "#10b981",
    level: "A2",
  },
  {
    id: "typing",
    name: "Gõ từ",
    nameVi: "Gõ từ tiếng Anh",
    description: "Gõ chính xác từ tiếng Anh để kiểm tra kỹ năng đánh vần",
    icon: Type,
    color: "#f59e0b",
    level: "B1",
  },
  {
    id: "match",
    name: "Ghép cặp",
    nameVi: "Nối từ với nghĩa",
    description: "Kéo và thả để ghép từ với nghĩa phù hợp",
    icon: MousePointer2,
    color: "#f97316",
    level: "A2",
  },
  {
    id: "order",
    name: "Sắp xếp câu",
    nameVi: "Sắp xếp từ thành câu",
    description: "Sắp xếp các từ thành câu có nghĩa",
    icon: ListOrdered,
    color: "#ec4899",
    level: "B1",
  },
  {
    id: "listen",
    name: "Nghe và chọn",
    nameVi: "Nghe và chọn đáp án",
    description: "Nghe phát âm và chọn từ đúng",
    icon: Headphones,
    color: "#8b5cf6",
    level: "B2",
  },
];

async function getPracticeStats(userId?: string) {
  if (!userId) return { totalCompleted: 0, byType: {} as Record<string, number> };

  // Placeholder - exercise results not implemented yet
  return { totalCompleted: 0, byType: {} as Record<string, number> };
}

export default async function PracticePage() {
  const session = await auth();
  const { totalCompleted, byType } = await getPracticeStats(session?.user?.id);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Dumbbell className="w-8 h-8 text-primary" />
            Luyện tập
          </h1>
          <p className="text-muted-foreground mt-1">
            6 loại bài tập đa dạng để luyện tập từ vựng
          </p>
        </div>

        {session?.user && totalCompleted > 0 && (
          <Card className="mb-8 bg-gradient-to-r from-primary/5 to-transparent">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Bài tập đã hoàn thành</p>
                  <p className="text-3xl font-bold">{totalCompleted}</p>
                </div>
                <div className="flex gap-4">
                  {PRACTICE_TYPES.slice(0, 4).map((type) => (
                    <div key={type.id} className="text-center">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-1"
                        style={{ backgroundColor: `${type.color}20` }}
                      >
                        <type.icon className="w-5 h-5" style={{ color: type.color }} />
                      </div>
                      <p className="text-xs font-medium">{byType[type.id] ?? 0}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRACTICE_TYPES.map((type) => {
            // Map practice type IDs to routes
            const routeMap: Record<string, string> = {
              quiz: "/practice/quiz",
              fill: "/practice/fill",
              typing: "/practice/typing",
              match: "/practice/match",
              order: "/practice/order",
              listen: "/practice/listen",
            };
            return (
              <Link key={type.id} href={routeMap[type.id] || `/practice/${type.id}`}>
              <Card className="hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer h-full group">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110"
                      style={{ backgroundColor: `${type.color}20` }}
                    >
                      <type.icon
                        className="w-6 h-6"
                        style={{ color: type.color }}
                      />
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {type.level}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{type.name}</CardTitle>
                  <p className="text-sm text-primary font-medium">
                    {type.nameVi}
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {type.description}
                  </p>
                  {session?.user && (byType[type.id] ?? 0) > 0 && (
                    <p className="text-xs text-muted-foreground mt-3">
                      Đã làm: {byType[type.id]} bài
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
            );
          })}
        </div>

        {/* Info Card */}
        <Card className="mt-8">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Target className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Mẹo luyện tập hiệu quả</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Làm bài tập đều đặn mỗi ngày để củng cố trí nhớ</li>
                  <li>• Kết hợp nhiều loại bài tập để phát triển các kỹ năng khác nhau</li>
                  <li>• Sau khi học từ mới, hãy luyện tập ngay để ghi nhớ tốt hơn</li>
                  <li>• Đặt mục tiêu nhỏ và có thể đạt được mỗi ngày</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
