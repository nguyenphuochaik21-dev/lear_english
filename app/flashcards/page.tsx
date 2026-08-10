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
  VolumeX,
  CheckCircle2,
  SkipForward,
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
  { label: "Again", shortcut: "1", color: "bg-red-500 hover:bg-red-600", description: "Quên" },
  { label: "Hard", shortcut: "2", color: "bg-orange-500 hover:bg-orange-600", description: "Khó" },
  { label: "Good", shortcut: "3", color: "bg-green-500 hover:bg-green-600", description: "Tốt" },
  { label: "Easy", shortcut: "4", color: "bg-blue-500 hover:bg-blue-600", description: "Dễ" },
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

      // Save to server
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

      // Next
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
            <div className="h-80 bg-muted rounded-xl" />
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
          <Card>
            <CardContent className="py-16 text-center">
              <h2 className="text-xl font-bold mb-2">Không có từ để học</h2>
              <p className="text-muted-foreground mb-6">
                Bạn cần học một bài học hoặc thêm từ vào danh sách trước.
              </p>
              <Button asChild>
                <a href="/lessons">Xem bài học</a>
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
          <Card className="text-center">
            <CardContent className="py-16">
              <CheckCircle2 className="w-16 h-16 mx-auto text-green-500 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Hoàn thành!</h2>
              <p className="text-muted-foreground mb-6">
                Bạn đã xem hết tất cả {total} flashcards
              </p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={() => { setCompleted(new Set()); setSkipped(new Set()); setCurrentIndex(0); }}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Học lại
                </Button>
                <Button onClick={() => { setCompleted(new Set()); setSkipped(new Set()); setCurrentIndex(0); }}>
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
            <h1 className="text-xl font-bold">Flashcards</h1>
            <p className="text-sm text-muted-foreground">
              {completed.size}/{total} đã xem • {remaining} còn lại
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleSkip}>
            <SkipForward className="w-4 h-4 mr-1" />
            Bỏ qua
          </Button>
        </div>

        <Progress value={progress} className="h-2 mb-8" />

        {/* Card */}
        {currentWord && (
          <div className="perspective-1000 mb-6" onClick={handleFlip}>
            <div
              className={`relative w-full cursor-pointer preserve-3d transition-transform duration-500 ${
                isFlipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden">
                <Card className="w-full min-h-[380px] flex flex-col items-center justify-center p-8 border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
                  <Badge variant="outline" className="mb-4">{currentWord.partOfSpeech}</Badge>
                  <h2 className="text-5xl font-bold mb-3 text-center">{currentWord.word}</h2>
                  <p className="text-muted-foreground font-mono text-lg mb-6">
                    {currentWord.phonetic || "—"}
                  </p>
                  <div className="flex gap-2 mb-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); speak(currentWord.word, "slow"); }}
                    >
                      <Volume2 className="w-4 h-4 mr-1" />
                      Chậm
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); speak(currentWord.word, "normal"); }}
                    >
                      <Volume2 className="w-4 h-4 mr-1" />
                      Thường
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">Nhấn để lật (Space)</p>
                </Card>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180">
                <Card className="w-full min-h-[380px] flex flex-col items-center justify-center p-8">
                  <p className="text-2xl font-bold mb-2 text-center">{currentWord.meaningVi}</p>
                  {currentWord.examples[0] && (
                    <div className="mt-4 text-center">
                      <p className="italic text-muted-foreground">
                        "{currentWord.examples[0].sentence}"
                      </p>
                      <p className="text-sm text-muted-foreground/70 mt-1">
                        {currentWord.examples[0].translation}
                      </p>
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-4"
                    onClick={(e) => { e.stopPropagation(); speak(currentWord.word, "normal"); }}
                  >
                    <Volume2 className="w-4 h-4 mr-1" />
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
                  className={`${r.color} text-white border-0 h-auto py-3 flex-col gap-0.5`}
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
          <div className="flex justify-center gap-4 mt-4">
            <Button variant="outline" size="sm" onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))} disabled={currentIndex === 0}>
              <ArrowLeft className="w-4 h-4 mr-1" />
              Trước
            </Button>
            <Button variant="outline" size="sm" onClick={handleSkip}>
              Tiếp
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
