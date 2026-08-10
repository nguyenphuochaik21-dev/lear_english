import { prisma } from "@/lib/prisma";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Monitor, Search, BookOpen, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tiếng Anh IT",
  description: "Học 1000+ thuật ngữ tiếng Anh chuyên ngành IT",
};

interface Props {
  searchParams: Promise<{ q?: string; category?: string }>;
}

async function getITWords(params: { q?: string; category?: string }) {
  const { q, category } = params;

  const where: Record<string, unknown> = {
    category: { type: "IT" },
  };

  if (q) {
    where.OR = [
      { word: { contains: q, mode: "insensitive" } },
      { meaningVi: { contains: q, mode: "insensitive" } },
    ];
  }
  if (category) {
    where.category = { slug: category };
  }

  const [words, categories] = await Promise.all([
    prisma.vocabularyWord.findMany({
      where,
      include: { category: { select: { name: true, nameVi: true, slug: true } } },
      orderBy: { frequencyRank: "asc" },
      take: 100,
    }),
    prisma.vocabularyCategory.findMany({
      where: { type: "IT" },
      select: { slug: true, name: true, nameVi: true, color: true },
      orderBy: { order: "asc" },
    }),
  ]);

  return { words, categories };
}

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "it-basics": "Phần cứng, phần mềm, thiết bị, hệ điều hành",
  programming: "Lập trình, cấu trúc dữ liệu, thuật toán",
  webdev: "Frontend, backend, API, web",
  database: "SQL, NoSQL, thiết kế dữ liệu",
  git: "Git, GitHub, quản lý phiên bản",
  "software-engineering": "Quy trình phát triển phần mềm",
  "ai-ml": "Trí tuệ nhân tạo, machine learning",
  "devops-cloud": "DevOps, Docker, Kubernetes, Cloud",
  cybersecurity: "Bảo mật, an ninh mạng",
  networking: "Mạng, giao thức, kết nối",
  data: "Phân tích dữ liệu, thống kê",
};

export default async function ITEnglishPage({ searchParams }: Props) {
  const params = await searchParams;
  const { words, categories } = await getITWords({
    q: params.q,
    category: params.category,
  });

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Monitor className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Tiếng Anh IT</h1>
              <p className="text-muted-foreground">
                {words.length}+ thuật ngữ chuyên ngành công nghệ
              </p>
            </div>
          </div>
        </div>

        {/* Category Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-8">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/it-english?category=${cat.slug}`}
              className="group"
            >
              <Card
                className={`hover:shadow-md hover:border-primary/30 transition-all cursor-pointer ${
                  params.category === cat.slug ? "border-primary bg-primary/5" : ""
                }`}
              >
                <CardContent className="p-4">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center mb-2"
                    style={{ backgroundColor: `${cat.color ?? "#3b82f6"}20` }}
                  >
                    <Monitor
                      className="w-4 h-4"
                      style={{ color: cat.color ?? "#3b82f6" }}
                    />
                  </div>
                  <p className="font-medium text-sm">{cat.nameVi}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                    {CATEGORY_DESCRIPTIONS[cat.slug] ?? cat.name}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <form className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  name="q"
                  placeholder="Tìm thuật ngữ IT..."
                  defaultValue={params.q ?? ""}
                  className="pl-10"
                />
              </div>
              <Button type="submit" variant="secondary">Tìm</Button>
              {params.category && (
                <Button variant="ghost" asChild>
                  <Link href="/it-english">Xóa lọc</Link>
                </Button>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        <p className="text-sm text-muted-foreground mb-4">
          {words.length === 0 ? "Không tìm thấy" : `Hiển thị ${words.length} từ`}
        </p>

        {words.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Search className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">Không tìm thấy từ nào</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {words.map((word) => (
              <Link key={word.id} href={`/words/${word.slug}`}>
                <Card className="hover:shadow-md hover:border-blue-500/30 transition-all cursor-pointer h-full">
                  <CardContent className="pt-5">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-base">{word.word}</h3>
                        <p className="text-xs text-muted-foreground font-mono">
                          {word.phonetic || "—"}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {word.level}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                      {word.meaningVi}
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="text-xs"
                      >
                        {word.category.nameVi}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {word.partOfSpeech}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
