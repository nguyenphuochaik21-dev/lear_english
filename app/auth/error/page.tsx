"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 mx-auto rounded-full bg-red-500/10 flex items-center justify-center mb-6">
          <AlertTriangle className="w-10 h-10 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Đăng nhập thất bại</h1>
        <p className="text-muted-foreground mb-6">
          Đã xảy ra lỗi trong quá trình đăng nhập. Vui lòng thử lại.
        </p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" asChild>
            <Link href="/">Trang chủ</Link>
          </Button>
          <Button asChild>
            <Link href="/auth/login">Thử đăng nhập lại</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
