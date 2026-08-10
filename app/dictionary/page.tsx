import { prisma } from "@/lib/prisma";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Search, Volume2, Bookmark, Filter } from "lucide-react";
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-primary" />
            Từ điển
          </h1>
          <p className="text-muted-foreground mt-1">
            Hơn {total.toLocaleString("vi-VN")} từ tiếng Anh với phiên âm, nghĩa và ví dụ
          </p>
        </div>

        {/* Search & Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <form className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  name="q"
                  placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt..."
                  defaultValue={q}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <select
                  name="level"
                  defaultValue={level}
                  className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Tất cả cấp độ</option>
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>{l} - {["Người mới", "Sơ cấp", "Trung cấp", "Trung cấp cao", "Nâng cao", "Thành thạo"][LEVELS.indexOf(l)]}</option>
                  ))}
                </select>
                <select
                  name="category"
                  defaultValue={category}
                  className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Tất cả danh mục</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.nameVi}</option>
                  ))}
                </select>
                <Button type="submit" variant="secondary">
                  <Filter className="w-4 h-4 mr-2" />
                  Lọc
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {total === 0 ? "Không tìm thấy từ nào" : `Hiển thị ${((page - 1) * PAGE_SIZE) + 1}–${Math.min(page * PAGE_SIZE, total)} trong ${total.toLocaleString("vi-VN")} từ`}
          </p>
        </div>

        {words.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Search className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">Không tìm thấy từ nào</h3>
              <p className="text-muted-foreground text-sm">
                Hãy thử tìm kiếm với từ khóa khác hoặc bỏ bộ lọc.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {words.map((word) => (
              <Link key={word.id} href={`/words/${word.slug}`}>
                <Card className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer h-full">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-lg leading-tight">{word.word}</h3>
                        <p className="text-xs text-muted-foreground font-mono">
                          {word.phonetic || "—"}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {word.level}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                      {word.meaningVi}
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {word.partOfSpeech}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {word.category.nameVi}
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
          <div className="flex items-center justify-center gap-2 mt-8">
            {page > 1 && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dictionary?q=${q}&level=${level}&category=${category}&page=${page - 1}`}>
                  Trước
                </Link>
              </Button>
            )}
            <span className="text-sm text-muted-foreground px-4">
              Trang {page} / {totalPages}
            </span>
            {page < totalPages && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dictionary?q=${q}&level=${level}&category=${category}&page=${page + 1}`}>
                  Sau
                </Link>
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
