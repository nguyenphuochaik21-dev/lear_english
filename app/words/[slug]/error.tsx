"use client";

import { useEffect } from "react";
import Link from "next/link";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft, Home } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Word detail error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardContent className="pt-12 pb-8 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-red-500/10 flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Đã xảy ra lỗi</h1>
            <p className="text-muted-foreground mb-6">
              Không thể tải chi tiết từ vựng. Vui lòng thử lại.
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={reset}>
                Thử lại
              </Button>
              <Button asChild>
                <Link href="/dictionary">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Về từ điển
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
