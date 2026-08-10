"use client";

import { useState } from "react";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, CheckCircle2, Volume2, ArrowRight, ArrowLeft } from "lucide-react";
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
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <BookOpen className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Học từ mới</h1>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Mỗi ngày học {WORDS_PER_SESSION} từ mới phù hợp với trình độ của bạn.
              Hệ thống SRS sẽ tự động sắp xếp ôn tập.
            </p>
            <Button size="lg" onClick={startSession} disabled={loading}>
              {loading ? "Đang tải..." : "Bắt đầu học"}
            </Button>
          </div>
        ) : sessionComplete ? (
          <Card className="text-center">
            <CardContent className="pt-12 pb-8">
              <div className="w-20 h-20 mx-auto rounded-full bg-green-500/10 flex items-center justify-center mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <h1 className="text-2xl font-bold mb-2">Hoàn thành phiên học!</h1>
              <p className="text-muted-foreground mb-6">
                Bạn đã học {learned.length} từ mới
              </p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={() => setSessionStarted(false)}>
                  Quay lại
                </Button>
                <Button onClick={startSession}>Học tiếp</Button>
              </div>
            </CardContent>
          </Card>
        ) : currentWord ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-lg font-bold">Học từ mới</h1>
                <p className="text-sm text-muted-foreground">
                  {currentIndex + 1} / {words.length} từ
                </p>
              </div>
              <Badge variant="outline">{learned.length} đã học</Badge>
            </div>

            <Progress value={progress} className="h-2 mb-6" />

            {/* Flashcard */}
            <div
              className="cursor-pointer"
              onClick={() => setIsFlipped((f) => !f)}
            >
              <Card
                className={`min-h-[380px] flex flex-col items-center justify-center p-8 transition-all border-primary/30 ${
                  isFlipped
                    ? "bg-gradient-to-br from-green-500/5 to-transparent"
                    : "bg-gradient-to-br from-primary/5 to-transparent"
                }`}
              >
                {!isFlipped ? (
                  <>
                    <Badge variant="outline" className="mb-4">{currentWord.partOfSpeech}</Badge>
                    <h2 className="text-5xl font-bold mb-2">{currentWord.word}</h2>
                    <p className="text-muted-foreground font-mono text-lg mb-2">
                      {currentWord.phonetic || "—"}
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mb-4"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(currentWord.word, "normal");
                      }}
                    >
                      <Volume2 className="w-4 h-4 mr-1" />
                      Nghe phát âm
                    </Button>
                    <p className="text-sm text-muted-foreground">Nhấn để xem nghĩa</p>
                  </>
                ) : (
                  <>
                    <p className="text-3xl font-bold mb-4 text-center">{currentWord.meaningVi}</p>
                    <div className="mt-4 text-center">
                      <p className="italic text-muted-foreground mb-2">
                        "{currentWord.example}"
                      </p>
                      <p className="text-sm text-muted-foreground/70">
                        {currentWord.exampleVi}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-4"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(currentWord.example, "slow");
                      }}
                    >
                      <Volume2 className="w-4 h-4 mr-1" />
                      Nghe ví dụ
                    </Button>
                  </>
                )}
              </Card>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  if (currentIndex < words.length - 1) {
                    setCurrentIndex((i) => i + 1);
                    setIsFlipped(false);
                  } else {
                    setSessionComplete(true);
                  }
                }}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Bỏ qua
              </Button>
              <Button
                className="flex-1 bg-green-500 hover:bg-green-600"
                onClick={() => markLearned(currentWord.id)}
                disabled={learned.includes(currentWord.id)}
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                {learned.includes(currentWord.id) ? "Đã học" : "Đã nhớ"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
