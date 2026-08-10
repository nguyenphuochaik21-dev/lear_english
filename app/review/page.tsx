"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Volume2,
  RotateCcw,
  Brain,
  Trophy,
  Zap,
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
  { label: "Again", shortcut: "1", color: "bg-red-500", description: "Tôi không nhớ" },
  { label: "Hard", shortcut: "2", color: "bg-orange-500", description: "Nhớ khó" },
  { label: "Good", shortcut: "3", color: "bg-green-500", description: "Nhớ bình thường" },
  { label: "Easy", shortcut: "4", color: "bg-blue-500", description: "Nhớ dễ" },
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

  // Load words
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

      // Save to server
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
        // continue even if save fails
      }

      // Next word
      if (currentIndex < words.length - 1) {
        setCurrentIndex((i) => i + 1);
        setIsFlipped(false);
      } else {
        setShowSummary(true);
      }
    },
    [currentWord, currentIndex, words.length, sessionId]
  );

  // Keyboard shortcuts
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

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </main>
      </div>
    );
  }

  // Summary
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
          <Card className="text-center">
            <CardContent className="pt-12 pb-8">
              <div className="w-20 h-20 mx-auto rounded-full bg-green-500/10 flex items-center justify-center mb-6">
                <Trophy className="w-10 h-10 text-green-500" />
              </div>
              <h1 className="text-2xl font-bold mb-2">Hoàn thành ôn tập!</h1>
              <p className="text-muted-foreground mb-8">
                Bạn đã ôn tập {results.length} từ
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                  { label: "Đúng", value: correct, icon: CheckCircle2, color: "text-green-500" },
                  { label: "Sai", value: results.length - correct, icon: XCircle, color: "text-red-500" },
                  { label: "Độ chính xác", value: `${accuracy}%`, icon: Zap, color: "text-yellow-500" },
                  { label: "Thời gian TB", value: `${avgTime}s`, icon: Brain, color: "text-blue-500" },
                ].map((item) => (
                  <div key={item.label} className="text-center">
                    <item.icon className={`w-5 h-5 mx-auto mb-1 ${item.color}`} />
                    <div className="text-2xl font-bold">{item.value}</div>
                    <div className="text-xs text-muted-foreground">{item.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2 mb-8 p-4 bg-primary/10 rounded-lg">
                <Zap className="w-5 h-5 text-primary" />
                <span className="font-bold">+{totalXP} XP</span>
              </div>

              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={() => router.push("/dashboard")}>
                  Quay lại dashboard
                </Button>
                <Button onClick={() => {
                  setWords([]);
                  setResults([]);
                  setCurrentIndex(0);
                  setShowSummary(false);
                  setLoading(true);
                  window.location.reload();
                }}>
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

  // Empty state
  if (!loading && words.length === 0) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <Card>
            <CardContent className="py-16 text-center">
              <Brain className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
              <h2 className="text-xl font-bold mb-2">Không có từ cần ôn tập</h2>
              <p className="text-muted-foreground mb-6">
                Hôm nay bạn đã ôn hết các từ rồi! Hãy học thêm từ mới.
              </p>
              <Button onClick={() => router.push("/learn")}>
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
            <h1 className="text-xl font-bold">Ôn tập</h1>
            <p className="text-sm text-muted-foreground">
              {currentIndex + 1} / {words.length} từ
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            Thoát
          </Button>
        </div>

        {/* Progress */}
        <Progress value={progress} className="h-2 mb-8" />

        {/* Flashcard */}
        {currentWord && (
          <div className="perspective-1000 mb-6" onClick={handleFlip}>
            <div
              className={`relative w-full min-h-[320px] cursor-pointer preserve-3d transition-transform duration-500 ${
                isFlipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden">
                <Card className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
                  <h2 className="text-5xl font-bold mb-3">{currentWord.word}</h2>
                  <p className="text-muted-foreground font-mono text-lg mb-2">
                    {currentWord.phonetic || "—"}
                  </p>
                  <Badge variant="outline" className="mb-6">{currentWord.partOfSpeech}</Badge>
                  <p className="text-sm text-muted-foreground">
                    Nhấn hoặc nhấn Space để lật
                  </p>
                </Card>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180">
                <Card className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8">
                  <p className="text-3xl font-bold mb-2 text-center">{currentWord.meaningVi}</p>
                  {currentWord.examples[0] && (
                    <p className="text-muted-foreground text-center italic mb-2">
                      "{currentWord.examples[0].sentence}"
                    </p>
                  )}
                  {currentWord.examples[0] && (
                    <p className="text-sm text-center text-muted-foreground/70">
                      {currentWord.examples[0].translation}
                    </p>
                  )}
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Rating Buttons */}
        {isFlipped && currentWord && (
          <div className="mb-4">
            <p className="text-center text-sm text-muted-foreground mb-4">
              Bạn nhớ từ này ở mức nào?
            </p>
            <div className="grid grid-cols-4 gap-2">
              {RATING_LABELS.map((rating) => (
                <Button
                  key={rating.label}
                  variant="outline"
                  className={`h-auto py-3 flex-col gap-1 ${rating.color} text-white border-0 hover:opacity-90`}
                  onClick={() => handleRating(parseInt(rating.shortcut) as 0 | 1 | 2 | 3)}
                >
                  <span className="font-bold">{rating.label}</span>
                  <span className="text-xs opacity-70">Phím {rating.shortcut}</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* TTS */}
        {currentWord && !isFlipped && (
          <div className="flex justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => speak(currentWord.word, "slow")}
            >
              <Volume2 className="w-4 h-4 mr-1" />
              Nghe chậm
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => speak(currentWord.word, "normal")}
            >
              <Volume2 className="w-4 h-4 mr-1" />
              Nghe bình thường
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
