import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full text-center">
        <div className="text-8xl font-bold text-primary/20 mb-4">404</div>
        <h1 className="text-2xl font-bold mb-2">Không tìm thấy trang</h1>
        <p className="text-muted-foreground mb-6">
          Trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button>
              <Home className="w-4 h-4 mr-2" />
              Về trang chủ
            </Button>
          </Link>
          <Link href="/dictionary">
            <Button variant="outline">
              <Search className="w-4 h-4 mr-2" />
              Tra từ điển
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
