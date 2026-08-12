import Link from "next/link";
import { MainNav } from "@/components/layout/main-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Search, ArrowLeft } from "lucide-react";

export default function WordNotFound() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-16 max-w-2xl text-center">
        <Card className="border-dashed">
          <CardContent className="pt-12 pb-8">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-10 h-10 text-muted-foreground" />
            </div>

            <h1 className="text-2xl font-bold mb-3">Không tìm thấy từ vựng</h1>
            <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
              Từ vựng bạn đang tìm kiếm không tồn tại trong hệ thống. Có thể từ này chưa được thêm vào hoặc đã bị xóa.
            </p>

            <div className="space-y-3">
              <Button asChild className="w-full">
                <Link href="/dictionary">
                  <Search className="w-4 h-4 mr-2" />
                  Tìm kiếm trong từ điển
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link href="/">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Quay về trang chủ
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
