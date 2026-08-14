"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  ArrowRight,
  Volume2,
  RotateCcw,
  CheckCircle2,
  SkipForward,
  Sparkles,
  VolumeX,
} from "lucide-react";
import { speak, stopSpeaking } from "@/lib/speech";

interface FlashcardWord {
  id: string;
  word: string;
  meaningVi: string;
  phonetic: string;
  partOfSpeech: string;
  examples: Array<{ sentence: string; translation: string }>;
}

const RATING_LABELS = [
  { label: "Again", shortcut: "1", color: "bg-gradient-to-br from-red-500 to-rose-500", description: "Quên" },
  { label: "Hard", shortcut: "2", color: "bg-gradient-to-br from-orange-500 to-amber-500", description: "Khó" },
  { label: "Good", shortcut: "3", color: "bg-gradient-to-br from-green-500 to-emerald-500", description: "Tốt" },
  { label: "Easy", shortcut: "4", color: "bg-gradient-to-br from-blue-500 to-cyan-500", description: "Dễ" },
];

export default function FlashcardsPage() {
  const [loading, setLoading] = useState(true);
  const [words, setWords] = useState<FlashcardWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [skipped, setSkipped] = useState<Set<number>>(new Set());
  const sessionId = useRef(() => crypto.randomUUID()).current;

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/flashcards/words");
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
    load();
    return () => stopSpeaking();
  }, []);

  const currentWord = words[currentIndex];
  const total = words.length;
  const progress = total > 0 ? (completed.size / total) * 100 : 0;
  const remaining = total - completed.size - skipped.size;

  const handleFlip = useCallback(() => {
    stopSpeaking();
    setIsFlipped((f) => !f);
  }, []);

  const handleRating = useCallback(
    async (rating: number) => {
      if (!currentWord) return;

      setCompleted((prev) => new Set([...prev, currentIndex]));
      setIsFlipped(false);

      try {
        await fetch("/api/flashcards/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            wordId: currentWord.id,
            rating,
            sessionId,
          }),
        });
      } catch {
        // continue
      }

      const next = words.findIndex(
        (_, i) => i > currentIndex && !completed.has(i) && !skipped.has(i)
      );
      if (next !== -1) {
        setCurrentIndex(next);
      } else {
        const first = words.findIndex((_, i) => !completed.has(i) && !skipped.has(i));
        if (first !== -1) setCurrentIndex(first);
      }
    },
    [currentWord, currentIndex, completed, skipped, words]
  );

  const handleSkip = useCallback(() => {
    setSkipped((prev) => new Set([...prev, currentIndex]));
    const next = words.findIndex(
      (_, i) => i > currentIndex && !completed.has(i) && !skipped.has(i)
    );
    if (next !== -1) {
      setCurrentIndex(next);
      setIsFlipped(false);
    } else {
      const first = words.findIndex((_, i) => !completed.has(i) && !skipped.has(i));
      if (first !== -1) {
        setCurrentIndex(first);
        setIsFlipped(false);
      }
    }
  }, [currentIndex, completed, skipped, words]);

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
      if (e.key === "s" || e.key === "S") handleSkip();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isFlipped, handleFlip, handleRating, handleSkip]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <div className="animate-pulse">
            <div className="h-8 w-32 bg-muted rounded mb-6" />
            <div className="h-[420px] bg-muted rounded-3xl" />
          </div>
        </main>
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <Card className="text-center card-gradient">
            <CardContent className="py-20">
              <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-primary flex items-center justify-center mb-8 shadow-xl">
                <Sparkles className="w-12 h-12 text-white" />
              </div>
              <Badge variant="outline" className="mb-6 bg-primary/5 text-primary border-primary/20">
                <Sparkles className="w-3 h-3 mr-1" />
                Flashcards
              </Badge>
              <h2 className="text-2xl font-bold mb-4">Không có từ để học</h2>
              <p className="text-muted-foreground mb-8 text-lg">
                Bạn cần học một bài học hoặc thêm từ vào danh sách trước.
              </p>
              <Button asChild className="h-12 px-8 btn-gradient shadow-lg font-semibold">
                <a href="/lessons">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Xem bài học
                </a>
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (remaining === 0) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <Card className="text-center card-gradient relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent" />
            <CardContent className="py-16 relative">
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-8 shadow-xl animate-bounce-in">
                <CheckCircle2 className="w-12 h-12 text-white" />
              </div>
              <Badge variant="outline" className="mb-6 bg-green-500/10 text-green-600 border-green-500/20">
                Hoàn thành!
              </Badge>
              <h2 className="text-3xl font-bold mb-4">Chúc mừng bạn! 🎉</h2>
              <p className="text-muted-foreground text-lg mb-10">
                Bạn đã xem hết tất cả <span className="font-bold text-foreground">{total}</span> flashcards
              </p>
              <div className="flex gap-4 justify-center">
                <Button variant="outline" size="lg" onClick={() => { setCompleted(new Set()); setSkipped(new Set()); setCurrentIndex(0); }} className="h-12 px-8">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Học lại
                </Button>
                <Button size="lg" onClick={() => { setCompleted(new Set()); setSkipped(new Set()); setCurrentIndex(0); }} className="h-12 px-8 btn-gradient shadow-lg font-semibold">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Tiếp tục
                </Button>
              </div>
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
            <Badge variant="outline" className="mb-2 bg-primary/5 text-primary border-primary/20">
              <Sparkles className="w-3 h-3 mr-1" />
              Flashcards
            </Badge>
            <h1 className="text-xl font-bold">{completed.size}/{total} đã xem</h1>
          </div>
          <Button variant="outline" size="sm" onClick={handleSkip} className="rounded-xl">
            <SkipForward className="w-4 h-4 mr-1" />
            Bỏ qua
          </Button>
        </div>

        <Progress value={progress} className="h-2 mb-8" />

        {/* Card */}
        {currentWord && (
          <div className="perspective-1000 mb-8" onClick={handleFlip}>
            <div
              className={`relative w-full cursor-pointer preserve-3d transition-transform duration-500 ${
                isFlipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden">
                <Card className="w-full min-h-[420px] flex flex-col items-center justify-center p-10 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent rounded-3xl">
                  <Badge variant="outline" className="mb-6 bg-primary/5">{currentWord.partOfSpeech}</Badge>
                  <h2 className="text-6xl font-bold mb-4 text-center tracking-tight">{currentWord.word}</h2>
                  <p className="text-muted-foreground font-mono text-xl mb-8">
                    {currentWord.phonetic || "—"}
                  </p>
                  <div className="flex gap-3 mb-6">
                    <Button
                      variant="secondary"
                      size="lg"
                      className="rounded-xl"
                      onClick={(e) => { e.stopPropagation(); speak(currentWord.word, "slow"); }}
                    >
                      <Volume2 className="w-5 h-5 mr-2" />
                      Chậm
                    </Button>
                    <Button
                      variant="secondary"
                      size="lg"
                      className="rounded-xl"
                      onClick={(e) => { e.stopPropagation(); speak(currentWord.word, "normal"); }}
                    >
                      <Volume2 className="w-5 h-5 mr-2" />
                      Thường
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">👆 Nhấn để lật (Space)</p>
                </Card>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180">
                <Card className="w-full min-h-[420px] flex flex-col items-center justify-center p-10 card-gradient rounded-3xl">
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
                  <Button
                    variant="ghost"
                    size="lg"
                    className="rounded-xl"
                    onClick={(e) => { e.stopPropagation(); speak(currentWord.word, "normal"); }}
                  >
                    <Volume2 className="w-5 h-5 mr-2" />
                    Nghe phát âm
                  </Button>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Rating */}
        {isFlipped && currentWord && (
          <div>
            <p className="text-center text-sm text-muted-foreground mb-4">
              Bạn nhớ từ này ở mức nào?
            </p>
            <div className="grid grid-cols-4 gap-2">
              {RATING_LABELS.map((r) => (
                <Button
                  key={r.label}
                  className={`${r.color} text-white border-0 hover:opacity-90 h-auto py-4 flex-col gap-1 rounded-xl shadow-lg`}
                  onClick={() => handleRating(parseInt(r.shortcut) as 0 | 1 | 2 | 3)}
                >
                  <span className="font-bold text-sm">{r.label}</span>
                  <span className="text-xs opacity-70">({r.shortcut})</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        {!isFlipped && (
          <div className="flex justify-center gap-4 mt-6">
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl"
              onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Trước
            </Button>
            <Button variant="outline" size="sm" className="rounded-xl" onClick={handleSkip}>
              Tiếp
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
