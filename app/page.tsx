import Link from "next/link";
import { auth } from "@/auth";
import {
  BookOpen,
  Brain,
  Target,
  Zap,
  Trophy,
  Smartphone,
  BarChart3,
  Repeat2,
  Star,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: BookOpen,
    title: "3000+ Từ vựng",
    titleVi: "Từ thông dụng nhất",
    description:
      "Học 3000 từ tiếng Anh phổ biến nhất, được phân loại theo trình độ CEFR từ A1 đến C2.",
    color: "#6366f1",
  },
  {
    icon: Brain,
    title: "Học từ vựng IT",
    titleVi: "1000+ thuật ngữ chuyên ngành",
    description:
      "Từ cơ bản đến nâng cao: lập trình, web, AI, DevOps, cybersecurity và hơn thế nữa.",
    color: "#f59e0b",
  },
  {
    icon: Repeat2,
    title: "Hệ thống SRS",
    titleVi: "Spaced Repetition thông minh",
    description:
      "Thuật toán SM-2 tự động sắp xếp ôn tập đúng lúc, giúp ghi nhớ lâu dài.",
    color: "#10b981",
  },
  {
    icon: Zap,
    title: "Flashcards",
    titleVi: "Thẻ học trực quan",
    description:
      "Giao diện flashcard đẹp mắt, hỗ trợ phát âm TTS, flip animation và phím tắt.",
    color: "#f97316",
  },
  {
    icon: Target,
    title: "Luyện tập đa dạng",
    titleVi: "6 loại bài tập",
    description:
      "Trắc nghiệm, điền khuyết, gõ từ, ghép cặp, sắp xếp câu, nghe và chọn.",
    color: "#ec4899",
  },
  {
    icon: Trophy,
    title: "Gamification",
    titleVi: "XP, streak, thành tựu",
    description:
      "Hệ thống điểm thưởng, streak hàng ngày và 18 thành tựu để bạn có động lực.",
    color: "#8b5cf6",
  },
];

const stats = [
  { label: "Từ vựng", value: "4,000+", icon: BookOpen },
  { label: "Bài học", value: "50+", icon: Target },
  { label: "Người học", value: "10,000+", icon: Star },
  { label: "Bài tập", value: "500+", icon: Zap },
];

const levels = [
  {
    level: "A1",
    name: "Người mới bắt đầu",
    description: "Cơ bản, giao tiếp đơn giản",
    color: "#22c55e",
    words: "~600 từ",
  },
  {
    level: "A2",
    name: "Sơ cấp",
    description: "Giao tiếp thường ngày, hiểu ý chính",
    color: "#10b981",
    words: "~700 từ",
  },
  {
    level: "B1",
    name: "Trung cấp",
    description: "Du lịch, công việc, thảo luận",
    color: "#f59e0b",
    words: "~800 từ",
  },
  {
    level: "B2",
    name: "Trung cấp cao",
    description: "Đọc hiểu phức tạp, diễn đạt ý",
    color: "#f97316",
    words: "~900 từ",
  },
  {
    level: "C1",
    name: "Nâng cao",
    description: "Ngôn ngữ học thuật, chuyên nghiệp",
    color: "#ef4444",
    words: "~500 từ",
  },
  {
    level: "C2",
    name: "Thành thạo",
    description: "Ngang hàng người bản ngữ",
    color: "#6366f1",
    words: "~500 từ",
  },
];

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-20 md:py-32">
        <div className="container px-4 mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="outline" className="mb-6 text-sm px-4 py-1.5">
              🚀 Đã có hơn 10,000 người học
            </Badge>

            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
              Học tiếng Anh thông minh
              <br />
              <span className="text-primary">cho người Việt</span>
            </h1>

            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              3000 từ thông dụng + 1000+ thuật ngữ IT. Flashcards, SRS thông minh,
              bài tập đa dạng, theo dõi tiến độ cá nhân hóa.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {session ? (
                <Button size="lg" asChild className="text-base px-8 h-12">
                  <Link href="/dashboard">
                    Tiếp tục học
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button size="lg" asChild className="text-base px-8 h-12">
                    <Link href="/auth/register">
                      Bắt đầu miễn phí
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="text-base px-8 h-12">
                    <Link href="/dictionary">Khám phá từ điển</Link>
                  </Button>
                </>
              )}
            </div>

            <p className="mt-6 text-sm text-muted-foreground flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              Không cần thẻ tín dụng
              <span className="mx-2">•</span>
              Miễn phí mãi mãi
              <span className="mx-2">•</span>
              Học trên mọi thiết bị
            </p>
          </div>
        </div>

        {/* Decorative gradient blobs */}
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl -z-10" />
      </section>

      {/* Stats */}
      <section className="border-y bg-muted/30 py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <stat.icon className="w-5 h-5 text-primary" />
                  <span className="text-3xl font-bold">{stat.value}</span>
                </div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Tất cả những gì bạn cần để học tiếng Anh
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Nền tảng học tiếng Anh toàn diện với công nghệ học tập hiện đại nhất
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((feature) => (
              <Card key={feature.title} className="group hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${feature.color}20` }}
                  >
                    <feature.icon
                      className="w-6 h-6"
                      style={{ color: feature.color }}
                    />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <p className="text-sm text-primary font-medium">
                    {feature.titleVi}
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CEFR Levels */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Lộ trình học theo chuẩn quốc tế
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Khung tham chiếu chung Châu Âu (CEFR) từ A1 đến C2
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 max-w-6xl mx-auto">
            {levels.map((lvl) => (
              <div
                key={lvl.level}
                className="rounded-xl border bg-card p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="text-2xl font-bold px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: `${lvl.color}20`,
                      color: lvl.color,
                    }}
                  >
                    {lvl.level}
                  </span>
                </div>
                <h3 className="font-semibold text-sm mb-1">{lvl.name}</h3>
                <p className="text-xs text-muted-foreground mb-2 leading-tight">
                  {lvl.description}
                </p>
                <Badge variant="secondary" className="text-xs">
                  {lvl.words}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!session && (
        <section className="py-24">
          <div className="container mx-auto px-4">
            <div className="rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-12 md:p-16 text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Sẵn sàng bắt đầu hành trình?
              </h2>
              <p className="text-primary-foreground/80 text-lg mb-8 max-w-xl mx-auto">
                Đăng ký miễn phí trong 30 giây và bắt đầu học tiếng Anh ngay hôm nay.
              </p>
              <Button
                size="lg"
                variant="secondary"
                asChild
                className="text-base px-8 h-12"
              >
                <Link href="/auth/register">
                  Tạo tài khoản miễn phí
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-bold">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-primary-foreground" />
              </div>
              <span>EngLearn</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 EngLearn. Học tiếng Anh thông minh cho người Việt.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
