"use client";

import { useState } from "react";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, CheckCircle2, Volume2, ArrowRight, ArrowLeft, Sparkles, RotateCcw } from "lucide-react";
import { speak } from "@/lib/speech";

interface LearnWord {
  id: string;
  word: string;
  meaningVi: string;
  phonetic: string;
  partOfSpeech: string;
  example: string;
  exampleVi: string;
  category: string;
}

const WORDS_PER_SESSION = 10;

export default function LearnPage() {
  const [words, setWords] = useState<LearnWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [learned, setLearned] = useState<string[]>([]);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);

  async function startSession() {
    setLoading(true);
    try {
      const res = await fetch("/api/learn/words");
      if (res.ok) {
        const data = await res.json();
        setWords(data.words || []);
        setCurrentIndex(0);
        setLearned([]);
        setSessionComplete(false);
        setSessionStarted(true);
        setIsFlipped(false);
      }
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  }

  async function markLearned(wordId: string) {
    if (learned.includes(wordId)) return;
    setLearned((prev) => [...prev, wordId]);

    try {
      await fetch("/api/learn/mark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wordId }),
      });
    } catch {
      // continue
    }

    if (currentIndex < words.length - 1) {
      setCurrentIndex((i) => i + 1);
      setIsFlipped(false);
    } else {
      setSessionComplete(true);
    }
  }

  const currentWord = words[currentIndex];
  const progress = words.length > 0 ? ((currentIndex) / words.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {!sessionStarted ? (
          <Card className="text-center card-gradient">
            <CardContent className="pt-16 pb-12">
              <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-primary flex items-center justify-center mb-8 shadow-xl">
                <BookOpen className="w-12 h-12 text-white" />
              </div>
              <Badge variant="outline" className="mb-6 bg-primary/5 text-primary border-primary/20">
                <Sparkles className="w-3 h-3 mr-1" />
                Học từ mới
              </Badge>
              <h1 className="text-3xl font-bold mb-4">Bắt đầu hành trình học từ mới</h1>
              <p className="text-muted-foreground text-lg mb-10 max-w-md mx-auto">
                Mỗi ngày học <span className="font-semibold text-foreground">{WORDS_PER_SESSION} từ mới</span> phù hợp với trình độ của bạn.
                Hệ thống SRS sẽ tự động sắp xếp ôn tập.
              </p>
              <Button size="lg" onClick={startSession} disabled={loading} className="h-14 px-10 text-base btn-gradient shadow-xl font-semibold">
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Đang tải...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Bắt đầu học
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : sessionComplete ? (
          <Card className="text-center card-gradient relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent" />
            <CardContent className="pt-16 pb-12 relative">
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-8 shadow-xl animate-bounce-in">
                <CheckCircle2 className="w-12 h-12 text-white" />
              </div>
              <Badge variant="outline" className="mb-6 bg-green-500/10 text-green-600 border-green-500/20">
                Hoàn thành!
              </Badge>
              <h1 className="text-3xl font-bold mb-4">Chúc mừng bạn! 🎉</h1>
              <p className="text-muted-foreground text-lg mb-4">
                Bạn đã học <span className="font-bold text-foreground text-2xl">{learned.length}</span> từ mới
              </p>
              <p className="text-sm text-muted-foreground mb-10">
                Hãy ôn tập thường xuyên để ghi nhớ lâu hơn nhé!
              </p>
              <div className="flex gap-4 justify-center">
                <Button variant="outline" size="lg" onClick={() => setSessionStarted(false)} className="h-12 px-8">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Quay lại
                </Button>
                <Button size="lg" onClick={startSession} className="h-12 px-8 btn-gradient shadow-lg font-semibold">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Học tiếp
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : currentWord ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <Badge variant="outline" className="mb-2 bg-primary/5 text-primary border-primary/20">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Học từ mới
                </Badge>
                <h1 className="text-xl font-bold">{currentIndex + 1} / {words.length}</h1>
              </div>
              <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-green-500/20">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {learned.length} đã học
              </Badge>
            </div>

            <Progress value={progress} className="h-2 mb-8" />

            {/* Flashcard */}
            <div
              className="cursor-pointer mb-8"
              onClick={() => setIsFlipped((f) => !f)}
            >
              <Card
                className={`min-h-[420px] flex flex-col items-center justify-center p-10 transition-all duration-500 ${
                  isFlipped
                    ? "bg-gradient-to-br from-green-500/5 to-transparent border-green-500/20"
                    : "bg-gradient-to-br from-primary/5 to-transparent border-primary/20"
                }`}
              >
                {!isFlipped ? (
                  <>
                    <Badge variant="outline" className="mb-6 bg-primary/5">{currentWord.partOfSpeech}</Badge>
                    <h2 className="text-6xl font-bold mb-4 tracking-tight">{currentWord.word}</h2>
                    <p className="text-muted-foreground font-mono text-xl mb-8">
                      {currentWord.phonetic || "—"}
                    </p>
                    <Button
                      variant="secondary"
                      size="lg"
                      className="mb-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(currentWord.word, "normal");
                      }}
                    >
                      <Volume2 className="w-5 h-5 mr-2" />
                      Nghe phát âm
                    </Button>
                    <p className="text-sm text-muted-foreground">👆 Nhấn để xem nghĩa</p>
                  </>
                ) : (
                  <>
                    <p className="text-3xl font-bold mb-6 text-center text-green-600">{currentWord.meaningVi}</p>
                    <div className="mt-4 text-center max-w-md">
                      <p className="italic text-muted-foreground text-lg mb-3">
                        "{currentWord.example}"
                      </p>
                      <p className="text-sm text-muted-foreground/70">
                        {currentWord.exampleVi}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="lg"
                      className="mt-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(currentWord.example, "slow");
                      }}
                    >
                      <Volume2 className="w-5 h-5 mr-2" />
                      Nghe ví dụ
                    </Button>
                  </>
                )}
              </Card>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <Button
                variant="outline"
                className="flex-1 h-14 text-base font-medium"
                onClick={() => {
                  if (currentIndex < words.length - 1) {
                    setCurrentIndex((i) => i + 1);
                    setIsFlipped(false);
                  } else {
                    setSessionComplete(true);
                  }
                }}
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Bỏ qua
              </Button>
              <Button
                className="flex-1 h-14 text-base font-semibold bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-lg"
                onClick={() => markLearned(currentWord.id)}
                disabled={learned.includes(currentWord.id)}
              >
                {learned.includes(currentWord.id) ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Đã học
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Đã nhớ ✓
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
