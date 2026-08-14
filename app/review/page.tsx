"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Volume2,
  RotateCcw,
  Brain,
  Trophy,
  Zap,
  Sparkles,
} from "lucide-react";
import { speak } from "@/lib/speech";

interface ReviewWord {
  id: string;
  word: string;
  meaningVi: string;
  phonetic: string;
  partOfSpeech: string;
  examples: Array<{ sentence: string; translation: string }>;
  status: string;
}

interface ReviewResult {
  wordId: string;
  rating: number;
  wasCorrect: boolean;
  responseTimeMs: number;
}

const RATING_LABELS = [
  { label: "Again", shortcut: "1", color: "bg-gradient-to-br from-red-500 to-rose-500", description: "Tôi không nhớ" },
  { label: "Hard", shortcut: "2", color: "bg-gradient-to-br from-orange-500 to-amber-500", description: "Nhớ khó" },
  { label: "Good", shortcut: "3", color: "bg-gradient-to-br from-green-500 to-emerald-500", description: "Nhớ bình thường" },
  { label: "Easy", shortcut: "4", color: "bg-gradient-to-br from-blue-500 to-cyan-500", description: "Nhớ dễ" },
];

export default function ReviewPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [words, setWords] = useState<ReviewWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [results, setResults] = useState<ReviewResult[]>([]);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [sessionId] = useState(() => crypto.randomUUID());
  const questionTimeRef = useRef<number>(0);

  useEffect(() => {
    async function loadWords() {
      try {
        const res = await fetch("/api/review/words");
        if (res.ok) {
          const data = await res.json();
          setWords(data.words || []);
        }
      } catch {
        setWords([]);
      } finally {
        setLoading(false);
      }
    }
    loadWords();
  }, []);

  const currentWord = words[currentIndex];
  const progress = words.length > 0 ? ((currentIndex) / words.length) * 100 : 0;

  const handleFlip = useCallback(() => {
    if (!isFlipped) {
      setIsFlipped(true);
      questionTimeRef.current = Date.now();
    }
  }, [isFlipped]);

  const handleRating = useCallback(
    async (rating: number) => {
      if (!currentWord) return;

      const responseTimeMs = Date.now() - questionTimeRef.current;

      const result: ReviewResult = {
        wordId: currentWord.id,
        rating,
        wasCorrect: rating >= 2,
        responseTimeMs,
      };

      setResults((prev) => [...prev, result]);

      try {
        await fetch("/api/review/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            wordId: currentWord.id,
            rating,
            responseTimeMs,
            sessionId,
          }),
        });
      } catch {
        // continue
      }

      if (currentIndex < words.length - 1) {
        setCurrentIndex((i) => i + 1);
        setIsFlipped(false);
      } else {
        setShowSummary(true);
      }
    },
    [currentWord, currentIndex, words.length, sessionId]
  );

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        handleFlip();
      }
      if (isFlipped) {
        if (e.key === "1") handleRating(0);
        if (e.key === "2") handleRating(1);
        if (e.key === "3") handleRating(2);
        if (e.key === "4") handleRating(3);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isFlipped, handleFlip, handleRating]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <Skeleton className="h-8 w-48 mb-6" />
          <Skeleton className="h-[400px] w-full rounded-3xl" />
        </main>
      </div>
    );
  }

  if (showSummary) {
    const correct = results.filter((r) => r.wasCorrect).length;
    const accuracy = results.length > 0 ? Math.round((correct / results.length) * 100) : 0;
    const avgTime = results.length > 0
      ? Math.round(results.reduce((s, r) => s + r.responseTimeMs, 0) / results.length / 1000)
      : 0;
    const totalXP = results.reduce((xp, r) => {
      let base = 5;
      if (r.wasCorrect) base += r.rating === 3 ? 5 : r.rating === 2 ? 2 : 0;
      return xp + base;
    }, 0);

    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <Card className="text-center card-gradient relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
            <CardContent className="pt-16 pb-12 relative">
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-8 shadow-xl animate-bounce-in">
                <Trophy className="w-12 h-12 text-white" />
              </div>
              <Badge variant="outline" className="mb-6 bg-green-500/10 text-green-600 border-green-500/20">
                <Sparkles className="w-3 h-3 mr-1" />
                Hoàn thành ôn tập!
              </Badge>
              <h1 className="text-3xl font-bold mb-4">Chúc mừng bạn! 🎉</h1>
              <p className="text-muted-foreground text-lg mb-10">
                Bạn đã ôn tập <span className="font-bold text-foreground">{results.length}</span> từ
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-2xl bg-green-500/10">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <div className="text-2xl font-bold text-green-600">{correct}</div>
                  <div className="text-xs text-muted-foreground">Đúng</div>
                </div>
                <div className="p-4 rounded-2xl bg-red-500/10">
                  <XCircle className="w-8 h-8 mx-auto mb-2 text-red-500" />
                  <div className="text-2xl font-bold text-red-600">{results.length - correct}</div>
                  <div className="text-xs text-muted-foreground">Sai</div>
                </div>
                <div className="p-4 rounded-2xl bg-yellow-500/10">
                  <Zap className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                  <div className="text-2xl font-bold text-yellow-600">{accuracy}%</div>
                  <div className="text-xs text-muted-foreground">Độ chính xác</div>
                </div>
                <div className="p-4 rounded-2xl bg-blue-500/10">
                  <Brain className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                  <div className="text-2xl font-bold text-blue-600">{avgTime}s</div>
                  <div className="text-xs text-muted-foreground">Thời gian TB</div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 mb-10 p-4 bg-primary/10 rounded-2xl">
                <Zap className="w-6 h-6 text-primary" />
                <span className="font-bold text-xl">+{totalXP} XP</span>
              </div>

              <div className="flex gap-4 justify-center">
                <Button variant="outline" size="lg" onClick={() => router.push("/dashboard")} className="h-12 px-8">
                  Quay lại dashboard
                </Button>
                <Button size="lg" onClick={() => {
                  setWords([]);
                  setResults([]);
                  setCurrentIndex(0);
                  setShowSummary(false);
                  setLoading(true);
                  window.location.reload();
                }} className="h-12 px-8 btn-gradient shadow-lg font-semibold">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Ôn tập tiếp
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!loading && words.length === 0) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <Card className="text-center card-gradient">
            <CardContent className="py-20">
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-8 shadow-xl">
                <CheckCircle2 className="w-12 h-12 text-white" />
              </div>
              <Badge variant="outline" className="mb-6 bg-green-500/10 text-green-600 border-green-500/20">
                Tuyệt vời!
              </Badge>
              <h2 className="text-2xl font-bold mb-4">Không có từ cần ôn tập</h2>
              <p className="text-muted-foreground mb-8 text-lg">
                Hôm nay bạn đã ôn hết các từ rồi! Hãy học thêm từ mới.
              </p>
              <Button size="lg" onClick={() => router.push("/learn")} className="h-12 px-8 btn-gradient shadow-lg font-semibold">
                <Sparkles className="w-4 h-4 mr-2" />
                Học từ mới
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Badge variant="outline" className="mb-2 bg-blue-500/10 text-blue-600 border-blue-500/20">
              <Brain className="w-3 h-3 mr-1" />
              Ôn tập
            </Badge>
            <h1 className="text-xl font-bold">{currentIndex + 1} / {words.length}</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")} className="rounded-xl">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Thoát
          </Button>
        </div>

        <Progress value={progress} className="h-2 mb-8" />

        {/* Flashcard */}
        {currentWord && (
          <div className="perspective-1000 mb-8" onClick={handleFlip}>
            <div
              className={`relative w-full cursor-pointer preserve-3d transition-transform duration-500 ${
                isFlipped ? "rotate-y-180" : ""
              }`}
            >
              <div className="absolute inset-0 backface-hidden">
                <Card className="w-full min-h-[380px] flex flex-col items-center justify-center p-10 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                  <Badge variant="outline" className="mb-6 bg-primary/5">{currentWord.partOfSpeech}</Badge>
                  <h2 className="text-6xl font-bold mb-4 tracking-tight">{currentWord.word}</h2>
                  <p className="text-muted-foreground font-mono text-xl mb-8">
                    {currentWord.phonetic || "—"}
                  </p>
                  <div className="flex gap-3 mb-4">
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={(e) => { e.stopPropagation(); speak(currentWord.word, "slow"); }}
                      className="rounded-xl"
                    >
                      <Volume2 className="w-5 h-5 mr-2" />
                      Chậm
                    </Button>
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={(e) => { e.stopPropagation(); speak(currentWord.word, "normal"); }}
                      className="rounded-xl"
                    >
                      <Volume2 className="w-5 h-5 mr-2" />
                      Thường
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">👆 Nhấn hoặc Space để lật</p>
                </Card>
              </div>

              <div className="absolute inset-0 backface-hidden rotate-y-180">
                <Card className="w-full min-h-[380px] flex flex-col items-center justify-center p-10 card-gradient">
                  <p className="text-3xl font-bold mb-6 text-center text-green-600">{currentWord.meaningVi}</p>
                  {currentWord.examples[0] && (
                    <div className="text-center max-w-md mb-6">
                      <p className="italic text-muted-foreground text-lg mb-2">
                        "{currentWord.examples[0].sentence}"
                      </p>
                      <p className="text-sm text-muted-foreground/70">
                        {currentWord.examples[0].translation}
                      </p>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Rating Buttons */}
        {isFlipped && currentWord && (
          <div>
            <p className="text-center text-sm text-muted-foreground mb-4">
              Bạn nhớ từ này ở mức nào?
            </p>
            <div className="grid grid-cols-4 gap-2">
              {RATING_LABELS.map((rating) => (
                <Button
                  key={rating.label}
                  variant="outline"
                  className={`${rating.color} text-white border-0 hover:opacity-90 h-auto py-4 flex-col gap-1 rounded-xl shadow-lg`}
                  onClick={() => handleRating(parseInt(rating.shortcut) as 0 | 1 | 2 | 3)}
                >
                  <span className="font-bold text-sm">{rating.label}</span>
                  <span className="text-xs opacity-70">Phím {rating.shortcut}</span>
                </Button>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
