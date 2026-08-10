import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Quản lý từ vựng" };

const PAGE_SIZE = 20;

interface Props {
  searchParams: Promise<{ page?: string; q?: string }>;
}

async function getWords(params: { page: number; q?: string }) {
  const { page, q } = params;

  const where = q
    ? {
        OR: [
          { word: { contains: q, mode: "insensitive" as const } },
          { meaningVi: { contains: q, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [words, total] = await Promise.all([
    prisma.vocabularyWord.findMany({
      where,
      include: { category: { select: { nameVi: true, slug: true } } },
      orderBy: { frequencyRank: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.vocabularyWord.count({ where }),
  ]);

  return { words, total, totalPages: Math.ceil(total / PAGE_SIZE) };
}

export default async function AdminWordsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") redirect("/");

  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const q = params.q ?? "";

  const { words, total, totalPages } = await getWords({ page, q });

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Quản lý từ vựng</h1>
              <p className="text-sm text-muted-foreground">
                {total.toLocaleString("vi-VN")} từ trong hệ thống
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" size="sm">
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
            <Button size="sm" asChild>
              <Link href="/admin/words/new">
                <Plus className="w-4 h-4 mr-2" />
                Thêm từ mới
              </Link>
            </Button>
          </div>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <form className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  name="q"
                  placeholder="Tìm từ..."
                  defaultValue={q}
                  className="pl-10"
                />
              </div>
              <Button type="submit" variant="secondary">Tìm kiếm</Button>
            </form>
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-4 font-medium">Từ</th>
                    <th className="text-left p-4 font-medium">Nghĩa</th>
                    <th className="text-left p-4 font-medium">Cấp độ</th>
                    <th className="text-left p-4 font-medium">Danh mục</th>
                    <th className="text-left p-4 font-medium">Phân loại</th>
                    <th className="text-right p-4 font-medium">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {words.map((word) => (
                    <tr key={word.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <div>
                          <p className="font-medium">{word.word}</p>
                          <p className="text-xs text-muted-foreground font-mono">{word.phonetic || "—"}</p>
                        </div>
                      </td>
                      <td className="p-4 max-w-xs">
                        <p className="line-clamp-2">{word.meaningVi}</p>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline">{word.level}</Badge>
                      </td>
                      <td className="p-4">
                        <Badge variant="secondary">{word.category.nameVi}</Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">{word.partOfSpeech}</td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                            <Link href={`/admin/words/${word.id}`}>
                              <Pencil className="w-3 h-3" />
                            </Link>
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" asChild>
                            <Link href={`/admin/words/${word.id}/delete`}>
                              <Trash2 className="w-3 h-3" />
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Trang {page} / {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} asChild={page > 1}>
                    {page > 1 ? (
                      <Link href={`/admin/words?page=${page - 1}&q=${q}`}>
                        <ChevronLeft className="w-4 h-4 mr-1" />
                        Trước
                      </Link>
                    ) : (
                      <span><ChevronLeft className="w-4 h-4 mr-1" />Trước</span>
                    )}
                  </Button>
                  <Button variant="outline" size="sm" disabled={page >= totalPages} asChild={page < totalPages}>
                    {page < totalPages ? (
                      <Link href={`/admin/words?page=${page + 1}&q=${q}`}>
                        Sau
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Link>
                    ) : (
                      <span>Sau<ChevronRight className="w-4 h-4 ml-1" /></span>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
