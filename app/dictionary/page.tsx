import { prisma } from "@/lib/prisma";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BookOpen, Search, Volume2, Filter, Sparkles, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Từ điển",
  description: "Tra cứu hơn 4000 từ tiếng Anh thông dụng và IT",
};

interface Props {
  searchParams: Promise<{ q?: string; level?: string; category?: string; page?: string }>;
}

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const LEVEL_COLORS: Record<string, string> = {
  A1: "#22c55e",
  A2: "#10b981",
  B1: "#f59e0b",
  B2: "#f97316",
  C1: "#ef4444",
  C2: "#6366f1",
};
const PAGE_SIZE = 30;

async function getWords(params: { q?: string; level?: string; category?: string; page: number }) {
  const { q, level, category, page } = params;

  const where: Record<string, unknown> = {};

  if (q) {
    where.OR = [
      { word: { contains: q, mode: "insensitive" } },
      { meaningVi: { contains: q, mode: "insensitive" } },
    ];
  }
  if (level) where.level = level;
  if (category) {
    where.category = { slug: category };
  }

  const [words, total, categories] = await Promise.all([
    prisma.vocabularyWord.findMany({
      where,
      include: { category: { select: { name: true, nameVi: true, slug: true } } },
      orderBy: { frequencyRank: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.vocabularyWord.count({ where }),
    prisma.vocabularyCategory.findMany({
      where: { type: "COMMON" },
      select: { slug: true, name: true, nameVi: true },
      orderBy: { order: "asc" },
    }),
  ]);

  return { words, total, totalPages: Math.ceil(total / PAGE_SIZE), categories };
}

export default async function DictionaryPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = params.q ?? "";
  const level = params.level ?? "";
  const category = params.category ?? "";
  const page = Math.max(1, parseInt(params.page ?? "1", 10));

  const { words, total, totalPages, categories } = await getWords({
    q,
    level,
    category,
    page,
  });

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <Badge variant="outline" className="mb-4 bg-primary/5 text-primary border-primary/20">
            <Sparkles className="w-3 h-3 mr-1" />
            Từ điển
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            Tra cứu từ vựng
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Hơn <span className="font-semibold text-foreground">{total.toLocaleString("vi-VN")}</span> từ tiếng Anh với phiên âm, nghĩa và ví dụ
          </p>
        </div>

        {/* Search & Filters */}
        <Card className="mb-6 card-gradient">
          <CardContent className="pt-6">
            <form className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  name="q"
                  placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt..."
                  defaultValue={q}
                  className="pl-12 h-12 text-base rounded-xl"
                />
              </div>
              <div className="flex gap-3 flex-wrap">
                <select
                  name="level"
                  defaultValue={level}
                  className="h-12 px-4 rounded-xl border border-input bg-background text-sm font-medium cursor-pointer"
                >
                  <option value="">Tất cả cấp độ</option>
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                <select
                  name="category"
                  defaultValue={category}
                  className="h-12 px-4 rounded-xl border border-input bg-background text-sm font-medium cursor-pointer"
                >
                  <option value="">Tất cả danh mục</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.nameVi}</option>
                  ))}
                </select>
                <Button type="submit" className="h-12 px-6 btn-gradient shadow-md font-medium rounded-xl">
                  <Filter className="w-4 h-4 mr-2" />
                  Lọc
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Results count */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-muted-foreground">
            {total === 0 ? (
              "Không tìm thấy từ nào"
            ) : (
              <>
                Hiển thị <span className="font-semibold text-foreground">{((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, total)}</span> trong{" "}
                <span className="font-semibold text-foreground">{total.toLocaleString("vi-VN")}</span> từ
              </>
            )}
          </p>
        </div>

        {words.length === 0 ? (
          <Card className="card-gradient">
            <CardContent className="py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Không tìm thấy từ nào</h3>
              <p className="text-muted-foreground text-lg">
                Hãy thử tìm kiếm với từ khóa khác hoặc bỏ bộ lọc.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {words.map((word) => (
              <Link key={word.id} href={`/words/${word.slug}`}>
                <Card className="hover:shadow-lg hover:border-primary/20 transition-all duration-300 cursor-pointer h-full card-gradient card-interactive">
                  <CardContent className="pt-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-xl leading-tight">{word.word}</h3>
                        <p className="text-sm text-muted-foreground font-mono mt-1">
                          {word.phonetic || "—"}
                        </p>
                      </div>
                      <Badge
                        variant="secondary"
                        className="text-xs font-bold px-2 py-1 shrink-0"
                        style={{
                          backgroundColor: `${LEVEL_COLORS[word.level] ?? "#6366f1"}20`,
                          color: LEVEL_COLORS[word.level] ?? "#6366f1",
                        }}
                      >
                        {word.level}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2 leading-relaxed">
                      {word.meaningVi}
                    </p>
                    <div className="flex items-center justify-between pt-3 border-t border-border/50">
                      <Badge variant="outline" className="text-xs bg-muted/50">
                        {word.partOfSpeech}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        {word.category?.nameVi}
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            {page > 1 && (
              <Button variant="outline" size="sm" asChild className="rounded-xl">
                <Link href={`/dictionary?q=${q}&level=${level}&category=${category}&page=${page - 1}`}>
                  ← Trước
                </Link>
              </Button>
            )}
            <div className="flex items-center gap-1 px-4">
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const p = i + 1;
                return (
                  <Button
                    key={p}
                    variant={p === page ? "default" : "ghost"}
                    size="sm"
                    className="w-10 h-10 rounded-lg"
                    asChild={p !== page}
                  >
                    {p === page ? (
                      <span>{p}</span>
                    ) : (
                      <Link href={`/dictionary?q=${q}&level=${level}&category=${category}&page=${p}`}>
                        {p}
                      </Link>
                    )}
                  </Button>
                );
              })}
            </div>
            {page < totalPages && (
              <Button variant="outline" size="sm" asChild className="rounded-xl">
                <Link href={`/dictionary?q=${q}&level=${level}&category=${category}&page=${page + 1}`}>
                  Sau →
                </Link>
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
