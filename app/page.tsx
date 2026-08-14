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
  Sparkles,
  Users,
  Clock,
  Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: BookOpen,
    title: "3000+ Từ vựng",
    titleVi: "Từ thông dụng nhất",
    description: "Học 3000 từ tiếng Anh phổ biến nhất, được phân loại theo trình độ CEFR từ A1 đến C2.",
    color: "from-violet-500 to-purple-500",
    bgColor: "bg-violet-500/10",
    textColor: "text-violet-500",
  },
  {
    icon: Brain,
    title: "Học từ vựng IT",
    titleVi: "1000+ thuật ngữ chuyên ngành",
    description: "Từ cơ bản đến nâng cao: lập trình, web, AI, DevOps, cybersecurity và hơn thế nữa.",
    color: "from-amber-500 to-orange-500",
    bgColor: "bg-amber-500/10",
    textColor: "text-amber-500",
  },
  {
    icon: Repeat2,
    title: "Hệ thống SRS",
    titleVi: "Spaced Repetition thông minh",
    description: "Thuật toán SM-2 tự động sắp xếp ôn tập đúng lúc, giúp ghi nhớ lâu dài.",
    color: "from-emerald-500 to-green-500",
    bgColor: "bg-emerald-500/10",
    textColor: "text-emerald-500",
  },
  {
    icon: Zap,
    title: "Flashcards",
    titleVi: "Thẻ học trực quan",
    description: "Giao diện flashcard đẹp mắt, hỗ trợ phát âm TTS, flip animation và phím tắt.",
    color: "from-orange-500 to-red-500",
    bgColor: "bg-orange-500/10",
    textColor: "text-orange-500",
  },
  {
    icon: Target,
    title: "Luyện tập đa dạng",
    titleVi: "6 loại bài tập",
    description: "Trắc nghiệm, điền khuyết, gõ từ, ghép cặp, sắp xếp câu, nghe và chọn.",
    color: "from-pink-500 to-rose-500",
    bgColor: "bg-pink-500/10",
    textColor: "text-pink-500",
  },
  {
    icon: Trophy,
    title: "Gamification",
    titleVi: "XP, streak, thành tựu",
    description: "Hệ thống điểm thưởng, streak hàng ngày và 18 thành tựu để bạn có động lực.",
    color: "from-indigo-500 to-blue-500",
    bgColor: "bg-indigo-500/10",
    textColor: "text-indigo-500",
  },
];

const stats = [
  { label: "Từ vựng", value: "4,000+", icon: BookOpen, color: "text-primary" },
  { label: "Bài học", value: "50+", icon: Target, color: "text-emerald-500" },
  { label: "Người học", value: "10,000+", icon: Users, color: "text-amber-500" },
  { label: "Bài tập", value: "500+", icon: Zap, color: "text-orange-500" },
];

const levels = [
  { level: "A1", name: "Người mới bắt đầu", description: "Cơ bản, giao tiếp đơn giản", color: "#22c55e", words: "~600 từ" },
  { level: "A2", name: "Sơ cấp", description: "Giao tiếp thường ngày, hiểu ý chính", color: "#10b981", words: "~700 từ" },
  { level: "B1", name: "Trung cấp", description: "Du lịch, công việc, thảo luận", color: "#f59e0b", words: "~800 từ" },
  { level: "B2", name: "Trung cấp cao", description: "Đọc hiểu phức tạp, diễn đạt ý", color: "#f97316", words: "~900 từ" },
  { level: "C1", name: "Nâng cao", description: "Ngôn ngữ học thuật, chuyên nghiệp", color: "#ef4444", words: "~500 từ" },
  { level: "C2", name: "Thành thạo", description: "Ngang hàng người bản ngữ", color: "#6366f1", words: "~500 từ" },
];

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-primary/5 to-background py-20 md:py-32">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-secondary/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="container relative px-4 mx-auto">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="outline" className="mb-8 text-sm px-5 py-2 bg-primary/5 border-primary/20 animate-bounce-in">
              <Sparkles className="w-4 h-4 mr-2 text-primary" />
              Đã có hơn 10,000 người học
            </Badge>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-tight">
              <span className="text-gradient-hero">Học tiếng Anh</span>
              <br />
              <span className="text-foreground">thông minh cho người Việt</span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              3000 từ thông dụng + 1000+ thuật ngữ IT. Flashcards, SRS thông minh,
              bài tập đa dạng, theo dõi tiến độ cá nhân hóa.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              {session ? (
                <Button size="lg" asChild className="text-base px-10 h-14 btn-gradient shadow-xl btn-glow font-semibold">
                  <Link href="/dashboard">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Tiếp tục học
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button size="lg" asChild className="text-base px-10 h-14 btn-gradient shadow-xl btn-glow font-semibold">
                    <Link href="/auth/register">
                      <Sparkles className="w-5 h-5 mr-2" />
                      Bắt đầu miễn phí
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="text-base px-8 h-14 font-medium">
                    <Link href="/dictionary">Khám phá từ điển</Link>
                  </Button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>Không cần thẻ tín dụng</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500" />
                <span>Miễn phí mãi mãi</span>
              </div>
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-blue-500" />
                <span>Học trên mọi thiết bị</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative -mt-8">
        <div className="container mx-auto px-4">
          <div className="bg-card rounded-3xl shadow-xl border p-8 md:p-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
              {stats.map((stat, index) => (
                <div key={stat.label} className="text-center animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl ${stat.color} bg-opacity-10 mb-3`}>
                    <stat.icon className={`w-7 h-7 ${stat.color}`} />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold mb-1">{stat.value}</div>
                  <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-mesh-primary">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 bg-primary/5 border-primary/20">
              Tính năng nổi bật
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Tất cả những gì bạn cần để <span className="text-gradient">học tiếng Anh</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Nền tảng học tiếng Anh toàn diện với công nghệ học tập hiện đại nhất
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <Card
                key={feature.title}
                className="card-gradient card-interactive group relative overflow-hidden animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardHeader className="relative">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                  >
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <CardTitle className="text-xl mb-1">{feature.title}</CardTitle>
                  <p className={`text-sm font-medium ${feature.textColor}`}>
                    {feature.titleVi}
                  </p>
                </CardHeader>
                <CardContent className="relative">
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CEFR Levels */}
      <section className="py-24 bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 bg-emerald-500/5 border-emerald-500/20 text-emerald-600">
              <Award className="w-4 h-4 mr-2" />
              Lộ trình chuẩn quốc tế
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Học theo <span className="text-gradient">chuẩn CEFR</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Khung tham chiếu chung Châu Âu từ A1 đến C2, phù hợp mọi trình độ
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 max-w-6xl mx-auto">
            {levels.map((lvl, index) => (
              <div
                key={lvl.level}
                className="rounded-2xl border bg-card p-5 hover:shadow-lg hover:border-primary/20 transition-all duration-300 animate-slide-up group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <span
                    className="text-3xl font-black px-3 py-1.5 rounded-xl"
                    style={{
                      backgroundColor: `${lvl.color}20`,
                      color: lvl.color,
                    }}
                  >
                    {lvl.level}
                  </span>
                </div>
                <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">{lvl.name}</h3>
                <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                  {lvl.description}
                </p>
                <Badge variant="secondary" className="text-xs bg-muted">
                  <Clock className="w-3 h-3 mr-1" />
                  {lvl.words}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!session && (
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-indigo-600 to-purple-700" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
          <div className="container relative mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center text-primary-foreground">
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                Sẵn sàng bắt đầu hành trình?
              </h2>
              <p className="text-xl mb-10 text-primary-foreground/80 max-w-xl mx-auto">
                Đăng ký miễn phí trong 30 giây và bắt đầu học tiếng Anh ngay hôm nay.
              </p>
              <Button
                size="lg"
                variant="secondary"
                asChild
                className="text-base px-10 h-14 font-semibold shadow-2xl"
              >
                <Link href="/auth/register">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Tạo tài khoản miễn phí
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">EngLearn</span>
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
