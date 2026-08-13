"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, CheckCircle2, Volume2, ArrowRight, ArrowLeft, Home } from "lucide-react";
import { speak } from "@/lib/speech";
import { toast } from "sonner";

interface LessonWord {
  id: string;
  word: string;
  meaningVi: string;
  phonetic: string;
  partOfSpeech: string;
  example: string;
  exampleVi: string;
}

export default function LessonLearnPage({ params }: { params: Promise<{ slug: string }> }) {
  const router = useRouter();
  const [words, setWords] = useState<LessonWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFlipped, setIsFlipped] = useState(false);
  const [learned, setLearned] = useState<string[]>([]);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [lessonSlug, setLessonSlug] = useState<string>("");

  useEffect(() => {
    params.then((p) => setLessonSlug(p.slug));
  }, [params]);

  useEffect(() => {
    if (!lessonSlug) return;
    async function load() {
      try {
        const res = await fetch(`/api/lessons/${lessonSlug}/words`);
        if (res.ok) {
          const data = await res.json();
          if (data.words?.length > 0) {
            setWords(data.words);
          }
        }
      } catch {
        // handle error
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [lessonSlug]);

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Đang tải...</div>
      </div>
    );
  }

  if (sessionComplete) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card className="text-center">
            <CardContent className="pt-12 pb-8">
              <div className="w-20 h-20 mx-auto rounded-full bg-green-500/10 flex items-center justify-center mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <h1 className="text-2xl font-bold mb-2">Hoàn thành bài học!</h1>
              <p className="text-muted-foreground mb-2">
                Bạn đã học {learned.length} từ
              </p>
              <div className="flex justify-center gap-2 mb-6">
                <Badge variant="outline" className="text-lg px-4 py-2">
                  {Math.round((learned.length / Math.max(words.length, 1)) * 100)}% hoàn thành
                </Badge>
              </div>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" asChild>
                  <Link href="/lessons">
                    <Home className="w-4 h-4 mr-2" />
                    Về bài học
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/lessons">
                    Tiếp tục học
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card className="text-center">
            <CardContent className="pt-12 pb-8">
              <BookOpen className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
              <h1 className="text-xl font-bold mb-2">Bài học trống</h1>
              <p className="text-muted-foreground mb-6">
                Bài học này chưa có từ vựng nào.
              </p>
              <Button asChild>
                <Link href="/lessons">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Về danh sách bài học
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-bold">Học bài học</h1>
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
                <Badge variant="outline" className="mb-4">{currentWord?.partOfSpeech}</Badge>
                <h2 className="text-5xl font-bold mb-2">{currentWord?.word}</h2>
                <p className="text-muted-foreground font-mono text-lg mb-2">
                  {currentWord?.phonetic || "—"}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mb-4"
                  onClick={(e) => {
                    e.stopPropagation();
                    speak(currentWord?.word || "", "normal");
                  }}
                >
                  <Volume2 className="w-4 h-4 mr-1" />
                  Nghe phát âm
                </Button>
                <p className="text-sm text-muted-foreground">Nhấn để xem nghĩa</p>
              </>
            ) : (
              <>
                <p className="text-3xl font-bold mb-4 text-center">{currentWord?.meaningVi}</p>
                <div className="mt-4 text-center">
                  <p className="italic text-muted-foreground mb-2">
                    &quot;{currentWord?.example}&quot;
                  </p>
                  <p className="text-sm text-muted-foreground/70">
                    {currentWord?.exampleVi}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-4"
                  onClick={(e) => {
                    e.stopPropagation();
                    speak(currentWord?.example || "", "slow");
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
            onClick={() => markLearned(currentWord?.id || "")}
            disabled={learned.includes(currentWord?.id || "")}
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            {learned.includes(currentWord?.id || "") ? "Đã học" : "Đã nhớ"}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
}
