import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BookOpen, Search, Volume2 } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tìm kiếm" };

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = params.q ?? "";

  if (!query || query.length < 2) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <h1 className="text-2xl font-bold mb-6">Tìm kiếm</h1>
          <form>
            <Input
              name="q"
              placeholder="Tìm từ..."
              autoFocus
              className="text-lg h-12"
            />
          </form>
        </main>
      </div>
    );
  }

  const words = await prisma.vocabularyWord.findMany({
    where: {
      OR: [
        { word: { contains: query, mode: "insensitive" } },
        { meaningVi: { contains: query, mode: "insensitive" } },
      ],
    },
    include: { category: { select: { nameVi: true } } },
    take: 20,
  });

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">Tìm kiếm</h1>
        <form className="mb-6">
          <Input
            name="q"
            placeholder="Tìm từ..."
            defaultValue={query}
            autoFocus
            className="text-lg h-12"
          />
        </form>

        {query && (
          <p className="text-sm text-muted-foreground mb-4">
            {words.length === 0
              ? `Không tìm thấy kết quả cho "${query}"`
              : `${words.length} kết quả cho "${query}"`}
          </p>
        )}

        <div className="space-y-3">
          {words.map((word) => (
            <Link key={word.id} href={`/words/${word.slug}`}>
              <Card className="hover:shadow-sm hover:border-primary/30 transition-all cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold">{word.word}</h3>
                        <Badge variant="outline" className="text-xs">{word.level}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">{word.phonetic}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">{word.category.nameVi}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{word.meaningVi}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {words.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Search className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">
                Không tìm thấy từ nào phù hợp với "{query}"
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Hãy thử tìm kiếm với từ khóa khác
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
