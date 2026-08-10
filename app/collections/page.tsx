import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layers, Plus, BookOpen, Calendar, Lock } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Bộ sưu tập" };

async function getCollections(userId: string) {
  return prisma.vocabularyCollection.findMany({
    where: { userId },
    include: {
      _count: { select: { words: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export default async function CollectionsPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");

  const collections = await getCollections(session.user.id!);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Layers className="w-8 h-8 text-primary" />
              Bộ sưu tập
            </h1>
            <p className="text-muted-foreground mt-1">
              Tạo bộ sưu tập từ vựng theo chủ đề riêng
            </p>
          </div>
          <Button asChild>
            <Link href="/collections/new">
              <Plus className="w-4 h-4 mr-2" />
              Tạo bộ sưu tập
            </Link>
          </Button>
        </div>

        {collections.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Layers className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
              <h2 className="text-lg font-medium mb-2">Chưa có bộ sưu tập nào</h2>
              <p className="text-muted-foreground text-sm mb-6">
                Tạo bộ sưu tập đầu tiên của bạn để lưu trữ từ vựng theo chủ đề
              </p>
              <Button asChild>
                <Link href="/collections/new">Tạo bộ sưu tập đầu tiên</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {collections.map((col) => (
              <Link key={col.id} href={`/collections/${col.id}`}>
                <Card className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer h-full">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <BookOpen className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{col.name}</h3>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(col.createdAt).toLocaleDateString("vi-VN")}
                          </p>
                        </div>
                      </div>
                      {col.isPublic ? (
                        <Badge variant="secondary" className="text-xs">Công khai</Badge>
                      ) : (
                        <Lock className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    {col.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {col.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        {col._count.words} từ
                      </Badge>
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
