"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Layers,
  Repeat2,
  GraduationCap,
  Monitor,
  Dumbbell,
  BarChart3,
  BookMarked,
  UserCircle,
  Settings,
  Target,
  LogOut,
  Shield,
  Menu,
  Search,
  BookmarkPlus,
  Home,
  X,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

const mainNavItems = [
  { href: "/dictionary", label: "Từ điển", icon: BookOpen },
  { href: "/learn", label: "Học từ", icon: Layers },
  { href: "/flashcards", label: "Flashcards", icon: BookmarkPlus },
  { href: "/review", label: "Ôn tập", icon: Repeat2 },
  { href: "/lessons", label: "Bài học", icon: GraduationCap },
  { href: "/it-english", label: "IT English", icon: Monitor },
  { href: "/practice", label: "Luyện tập", icon: Dumbbell },
];

const userNavItems = [
  { href: "/progress", label: "Tiến độ học tập", icon: BarChart3 },
  { href: "/my-lessons", label: "Bài học của tôi", icon: BookMarked },
  { href: "/collections", label: "Bộ sưu tập", icon: Layers },
  { href: "/profile", label: "Hồ sơ", icon: UserCircle },
  { href: "/settings", label: "Cài đặt", icon: Settings },
  { href: "/goals", label: "Mục tiêu", icon: Target },
];

export function MainNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Desktop Navigation */}
      <header
        className={cn(
          "sticky top-0 z-50 hidden md:block transition-all duration-300",
          scrolled
            ? "bg-background/95 backdrop-blur-xl border-b shadow-soft"
            : "bg-transparent"
        )}
      >
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-md group-hover:shadow-lg transition-all">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -inset-1 bg-gradient-primary rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity -z-10" />
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight">EngLearn</span>
                <span className="hidden text-xs text-muted-foreground block">Học tiếng Anh</span>
              </div>
            </Link>

            {/* Main Nav */}
            <nav className="flex items-center gap-1">
              {mainNavItems.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* User Menu */}
            <div className="flex items-center gap-3">
              <Link href="/search">
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Search className="w-5 h-5" />
                </Button>
              </Link>

              {session ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-muted/50 transition-colors"
                    >
                      <Avatar className="w-9 h-9 border-2 border-primary/20">
                        <AvatarFallback className="bg-gradient-primary text-white text-sm font-semibold">
                          {initials(session.user?.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="hidden lg:block text-left">
                        <p className="text-sm font-medium leading-none">
                          {session.user?.name?.split(" ")[0]}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {session.user?.email}
                        </p>
                      </div>
                      <ChevronDown className="w-4 h-4 text-muted-foreground hidden lg:block" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64 p-2">
                    <DropdownMenuLabel className="p-3 bg-muted/50 rounded-lg mb-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-gradient-primary text-white font-semibold">
                            {initials(session.user?.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{session.user?.name}</p>
                          <p className="text-xs text-muted-foreground">{session.user?.email}</p>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                    <div className="mb-2 p-3 bg-primary/5 rounded-lg">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Mục tiêu hôm nay</span>
                        <span className="font-medium">7/10 từ</span>
                      </div>
                      <Progress value={70} className="h-1.5" />
                    </div>
                    <DropdownMenuSeparator className="my-2" />
                    {userNavItems.map((item) => (
                      <DropdownMenuItem
                        key={item.href}
                        asChild
                        className="cursor-pointer rounded-lg py-2.5"
                      >
                        <Link href={item.href}>
                          <item.icon className="mr-3 h-4 w-4 text-primary" />
                          {item.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                    {session.user?.role === "ADMIN" && (
                      <>
                        <DropdownMenuSeparator className="my-2" />
                        <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2.5">
                          <Link href="/admin">
                            <Shield className="mr-3 h-4 w-4 text-amber-500" />
                            Quản trị hệ thống
                            <Badge variant="secondary" className="ml-auto text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                              Admin
                            </Badge>
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator className="my-2" />
                    <DropdownMenuItem
                      className="cursor-pointer text-destructive rounded-lg py-2.5 focus:text-destructive"
                      onClick={() => signOut()}
                    >
                      <LogOut className="mr-3 h-4 w-4" />
                      Đăng xuất
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" asChild className="font-medium">
                    <Link href="/auth/login">Đăng nhập</Link>
                  </Button>
                  <Button asChild className="btn-gradient font-medium shadow-md">
                    <Link href="/auth/register">Đăng ký</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <header className="sticky top-0 z-50 md:hidden">
        <div
          className={cn(
            "transition-all duration-300",
            scrolled ? "bg-background/95 backdrop-blur-xl shadow-soft" : "bg-background"
          )}
        >
          <div className="flex h-14 items-center justify-between px-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold">EngLearn</span>
            </Link>

            <div className="flex items-center gap-1">
              <Link href="/search">
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Search className="w-5 h-5" />
                </Button>
              </Link>

              {session ? (
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="rounded-full">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-gradient-primary text-white text-xs font-semibold">
                            {initials(session.user?.name)}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64 p-2">
                      <DropdownMenuLabel className="p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className="bg-gradient-primary text-white font-semibold">
                              {initials(session.user?.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{session.user?.name}</p>
                            <p className="text-xs text-muted-foreground">{session.user?.email}</p>
                          </div>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="my-2" />
                      {userNavItems.map((item) => (
                        <DropdownMenuItem key={item.href} asChild className="cursor-pointer rounded-lg py-2.5">
                          <Link href={item.href}>
                            <item.icon className="mr-3 h-4 w-4" />
                            {item.label}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                      {session.user?.role === "ADMIN" && (
                        <>
                          <DropdownMenuSeparator className="my-2" />
                          <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2.5">
                            <Link href="/admin">
                              <Shield className="mr-3 h-4 w-4" />
                              Quản trị
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuSeparator className="my-2" />
                      <DropdownMenuItem
                        onClick={() => signOut()}
                        className="cursor-pointer text-destructive rounded-lg py-2.5"
                      >
                        <LogOut className="mr-3 h-4 w-4" />
                        Đăng xuất
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                    <SheetTrigger asChild>
                      <Button variant="ghost" size="icon" className="rounded-full">
                        <Menu className="w-5 h-5" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-80 p-0">
                      <div className="p-6 border-b bg-gradient-to-r from-primary/5 to-transparent">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-12 h-12">
                            <AvatarFallback className="bg-gradient-primary text-white font-semibold">
                              {initials(session.user?.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{session.user?.name}</p>
                            <p className="text-sm text-muted-foreground">{session.user?.email}</p>
                          </div>
                        </div>
                      </div>
                      <nav className="flex flex-col p-3">
                        {mainNavItems.map((item) => {
                          const isActive =
                            pathname === item.href || pathname.startsWith(item.href + "/");
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setMobileOpen(false)}
                              className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                                isActive
                                  ? "bg-primary/10 text-primary"
                                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
                              )}
                            >
                              <item.icon className="w-5 h-5" />
                              {item.label}
                            </Link>
                          );
                        })}
                      </nav>
                    </SheetContent>
                  </Sheet>
                </>
              ) : (
                <Button variant="ghost" size="sm" asChild className="font-medium">
                  <Link href="/auth/login">Đăng nhập</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      {session && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/95 backdrop-blur-xl border-t shadow-lg">
          <div className="flex items-center justify-around py-2 px-2">
            {[
              { href: "/dashboard", icon: Home, label: "Trang chủ" },
              { href: "/learn", icon: Layers, label: "Học" },
              { href: "/review", icon: Repeat2, label: "Ôn tập" },
              { href: "/progress", icon: BarChart3, label: "Tiến độ" },
              { href: "/profile", icon: UserCircle, label: "Cá nhân" },
            ].map((item) => {
              const isActive = pathname === item.href || (item.href === "/dashboard" && pathname === "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors min-w-[60px]",
                    isActive
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
