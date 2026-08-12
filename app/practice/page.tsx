import Link from "next/link";
import { auth } from "@/auth";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dumbbell,
  Target,
  CheckCircle2,
  Type,
  MousePointer2,
  ListOrdered,
  Headphones,
  Sparkles,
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
    difficulty: 1,
  },
  {
    id: "fill",
    name: "Điền khuyết",
    nameVi: "Điền từ còn thiếu",
    description: "Điền từ còn thiếu vào câu hoàn chỉnh",
    icon: Type,
    color: "#10b981",
    level: "A2",
    difficulty: 2,
  },
  {
    id: "match",
    name: "Ghép cặp",
    nameVi: "Nối từ với nghĩa",
    description: "Ghép từ tiếng Anh với nghĩa tiếng Việt",
    icon: MousePointer2,
    color: "#f97316",
    level: "A2",
    difficulty: 2,
  },
  {
    id: "typing",
    name: "Gõ từ",
    nameVi: "Gõ từ tiếng Anh",
    description: "Gõ chính xác từ tiếng Anh để kiểm tra kỹ năng đánh vần",
    icon: Type,
    color: "#f59e0b",
    level: "B1",
    difficulty: 3,
  },
  {
    id: "order",
    name: "Sắp xếp câu",
    nameVi: "Sắp xếp từ thành câu",
    description: "Kéo và thả để sắp xếp các từ thành câu có nghĩa",
    icon: ListOrdered,
    color: "#ec4899",
    level: "B1",
    difficulty: 3,
  },
  {
    id: "listen",
    name: "Nghe và chọn",
    nameVi: "Nghe và chọn đáp án",
    description: "Nghe phát âm và chọn từ đúng",
    icon: Headphones,
    color: "#8b5cf6",
    level: "B2",
    difficulty: 4,
  },
];

const LEVEL_FILTERS = [
  { value: "all", label: "Tất cả" },
  { value: "A1", label: "A1" },
  { value: "A2", label: "A2" },
  { value: "B1", label: "B1" },
  { value: "B2", label: "B2" },
  { value: "C1", label: "C1" },
  { value: "C2", label: "C2" },
];

export default async function PracticePage() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8 animate-fade-in-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Dumbbell className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Luyện tập</h1>
              <p className="text-muted-foreground">
                6 loại bài tập đa dạng • Chọn cấp độ phù hợp với bạn
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 hover:border-primary/40 transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Luyện tập nhanh</p>
                  <p className="text-xs text-muted-foreground">10 câu • 5 phút</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/20 transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <Target className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Ôn tập yếu điểm</p>
                  <p className="text-xs text-muted-foreground">Tập trung từ hay sai</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/20 transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                  <Dumbbell className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Luyện theo chủ đề</p>
                  <p className="text-xs text-muted-foreground">IT, giao tiếp...</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Practice Types */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Chọn loại bài tập</h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PRACTICE_TYPES.map((type, index) => {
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
                <Card
                  className={`hover:shadow-lg hover:border-primary/30 hover:-translate-y-1 transition-all duration-200 cursor-pointer h-full group animate-fade-in-up stagger-${index + 1}`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110 shadow-sm"
                        style={{ backgroundColor: `${type.color}15` }}
                      >
                        <type.icon
                          className="w-7 h-7"
                          style={{ color: type.color }}
                        />
                      </div>
                      <Badge
                        variant="outline"
                        className="text-xs font-semibold"
                        style={{
                          borderColor: type.color,
                          color: type.color,
                        }}
                      >
                        {type.level}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {type.name}
                    </CardTitle>
                    <p className="text-sm font-medium" style={{ color: type.color }}>
                      {type.nameVi}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {type.description}
                    </p>
                    <div className="mt-4 flex items-center gap-1">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-1.5 rounded-full ${
                            i < type.difficulty ? "bg-primary" : "bg-muted"
                          }`}
                          style={{
                            width: i < type.difficulty ? "20px" : "12px",
                            opacity: i < type.difficulty ? 1 : 0.3,
                          }}
                        />
                      ))}
                      <span className="text-xs text-muted-foreground ml-2">
                        {type.difficulty === 1 ? "Dễ" : type.difficulty === 2 ? "Trung bình" : type.difficulty === 3 ? "Khó" : "Rất khó"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Tips Card */}
        <Card className="mt-10 bg-gradient-to-r from-muted/50 to-muted/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Mẹo luyện tập hiệu quả</h3>
                <ul className="grid md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Làm bài tập đều đặn mỗi ngày để củng cố trí nhớ
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Kết hợp nhiều loại bài tập để phát triển kỹ năng
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Sau khi học từ mới, hãy luyện tập ngay
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Bắt đầu từ cấp độ phù hợp, tăng dần độ khó
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
