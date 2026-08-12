"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface MatchPair {
  id: string;
  english: string;
  vietnamese: string;
}

export default function MatchPracticePage() {
  const router = useRouter();
  const [pairs, setPairs] = useState<MatchPair[]>([]);
  const [englishOptions, setEnglishOptions] = useState<{ id: string; text: string }[]>([]);
  const [vietnameseOptions, setVietnameseOptions] = useState<{ id: string; text: string }[]>([]);
  const [selectedEnglish, setSelectedEnglish] = useState<string | null>(null);
  const [selectedVietnamese, setSelectedVietnamese] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/practice/match?limit=8");
        const data = await res.json();
        if (data.pairs?.length > 0) {
          setPairs(data.pairs);
          setEnglishOptions(shuffleArray(data.pairs.map((p: MatchPair) => ({ id: p.id, text: p.english }))));
          setVietnameseOptions(shuffleArray(data.pairs.map((p: MatchPair) => ({ id: p.id, text: p.vietnamese }))));
        } else {
          const fallback = generateFallbackPairs();
          setPairs(fallback);
          setEnglishOptions(shuffleArray(fallback.map((p) => ({ id: p.id, text: p.english }))));
          setVietnameseOptions(shuffleArray(fallback.map((p) => ({ id: p.id, text: p.vietnamese }))));
        }
      } catch {
        const fallback = generateFallbackPairs();
        setPairs(fallback);
        setEnglishOptions(shuffleArray(fallback.map((p) => ({ id: p.id, text: p.english }))));
        setVietnameseOptions(shuffleArray(fallback.map((p) => ({ id: p.id, text: p.vietnamese }))));
      }
      setLoading(false);
    }
    load();
  }, []);

  function generateFallbackPairs(): MatchPair[] {
    return [
      { id: "1", english: "algorithm", vietnamese: "thuật toán" },
      { id: "2", english: "database", vietnamese: "cơ sở dữ liệu" },
      { id: "3", english: "function", vietnamese: "hàm" },
      { id: "4", english: "variable", vietnamese: "biến" },
      { id: "5", english: "deploy", vietnamese: "triển khai" },
      { id: "6", english: "debug", vietnamese: "gỡ lỗi" },
      { id: "7", english: "compile", vietnamese: "biên dịch" },
      { id: "8", english: "server", vietnamese: "máy chủ" },
    ];
  }

  function shuffleArray<T>(array: T[]): T[] {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }

  const progress = (matched.size / pairs.length) * 100;

  function handleSelectEnglish(id: string) {
    if (matched.has(id)) return;
    setSelectedEnglish(selectedEnglish === id ? null : id);
  }

  function handleSelectVietnamese(id: string) {
    if (matched.has(id)) return;
    setSelectedVietnamese(selectedVietnamese === id ? null : id);
  }

  useEffect(() => {
    if (selectedEnglish && selectedVietnamese) {
      if (selectedEnglish === selectedVietnamese) {
        const newMatched = new Set(matched);
        newMatched.add(selectedEnglish);
        setMatched(newMatched);
        setScore((s) => s + 1);
        toast.success("Ghép đúng!");
      } else {
        toast.error("Ghép sai!");
      }
      setSelectedEnglish(null);
      setSelectedVietnamese(null);

      if (matched.size + 1 === pairs.length) {
        setIsComplete(true);
      }
    }
  }, [selectedEnglish, selectedVietnamese]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Đang tải...</div>
      </div>
    );
  }

  if (isComplete) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card>
            <CardContent className="pt-8 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h1 className="text-2xl font-bold mb-2">Hoàn thành!</h1>
              <p className="text-4xl font-bold text-primary mb-6">
                {score}/{pairs.length}
              </p>
              <div className="space-y-3">
                <Button onClick={() => router.push("/practice")} className="w-full">
                  Quay lại luyện tập
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push("/dashboard")}
                  className="w-full"
                >
                  Về Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Đã ghép: {matched.size}/{pairs.length}
            </span>
            <Badge variant="outline">Ghép cặp</Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-center text-xl">
              Ghép từ tiếng Anh với nghĩa tiếng Việt
            </CardTitle>
          </CardHeader>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Tiếng Anh
            </h3>
            {englishOptions.map((option) => {
              const isMatched = matched.has(option.id);
              const isSelected = selectedEnglish === option.id;

              return (
                <Button
                  key={option.id}
                  variant="outline"
                  className={`w-full justify-start h-14 ${
                    isMatched
                      ? "bg-green-500/20 border-green-500 opacity-50"
                      : isSelected
                      ? "bg-primary/10 border-primary"
                      : ""
                  }`}
                  onClick={() => handleSelectEnglish(option.id)}
                  disabled={isMatched}
                >
                  {option.text}
                  {isMatched && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />}
                </Button>
              );
            })}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Tiếng Việt
            </h3>
            {vietnameseOptions.map((option) => {
              const isMatched = matched.has(option.id);
              const isSelected = selectedVietnamese === option.id;

              return (
                <Button
                  key={option.id}
                  variant="outline"
                  className={`w-full justify-start h-14 ${
                    isMatched
                      ? "bg-green-500/20 border-green-500 opacity-50"
                      : isSelected
                      ? "bg-primary/10 border-primary"
                      : ""
                  }`}
                  onClick={() => handleSelectVietnamese(option.id)}
                  disabled={isMatched}
                >
                  {option.text}
                  {isMatched && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
