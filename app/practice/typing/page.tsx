"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, ArrowRight, Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";
import { toast } from "sonner";

interface TypingWord {
  id: string;
  word: string;
  meaning: string;
  phonetic: string;
}

export default function TypingPracticePage() {
  const router = useRouter();
  const [words, setWords] = useState<TypingWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/practice/typing?limit=10");
        const data = await res.json();
        if (data.questions?.length > 0) {
          setWords(data.questions);
        } else {
          setWords(generateFallbackWords());
        }
      } catch {
        setWords(generateFallbackWords());
      }
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    if (!showResult && currentIndex > 0) {
      inputRef.current?.focus();
    }
  }, [currentIndex, showResult]);

  function generateFallbackWords(): TypingWord[] {
    return [
      { id: "1", word: "algorithm", meaning: "thuật toán", phonetic: "/ˈælɡərɪðəm/" },
      { id: "2", word: "database", meaning: "cơ sở dữ liệu", phonetic: "/ˈdeɪtəbeɪs/" },
      { id: "3", word: "function", meaning: "hàm", phonetic: "/ˈfʌŋkʃən/" },
      { id: "4", word: "variable", meaning: "biến", phonetic: "/ˈveəriəbl/" },
      { id: "5", word: "compiler", meaning: "trình biên dịch", phonetic: "/kəmˈpaɪlər/" },
      { id: "6", word: "debugger", meaning: "trình gỡ lỗi", phonetic: "/diːˈbʌɡər/" },
      { id: "7", word: "repository", meaning: "kho chứa", phonetic: "/rɪˈpɒzətəri/" },
      { id: "8", word: "framework", meaning: "khung làm việc", phonetic: "/ˈfreɪmwɜːrk/" },
      { id: "9", word: "deployment", meaning: "triển khai", phonetic: "/dɪˈplɔɪmənt/" },
      { id: "10", word: "authentication", meaning: "xác thực", phonetic: "/ɔːˌθentɪˈkeɪʃən/" },
    ];
  }

  const currentWord = words[currentIndex];
  const progress = ((currentIndex + 1) / words.length) * 100;
  const accuracy = startTime && endTime
    ? Math.round((score / (currentIndex + 1)) * 100)
    : null;
  const wpm = startTime && endTime
    ? Math.round((currentIndex + 1) / ((endTime - startTime) / 60000))
    : null;

  function normalizeAnswer(str: string): string {
    return str.toLowerCase().trim();
  }

  function handleCheck() {
    if (!userInput.trim() || !currentWord) return;

    if (!startTime) {
      setStartTime(Date.now());
    }

    const correct = normalizeAnswer(userInput) === normalizeAnswer(currentWord.word);

    if (correct) {
      setScore((s) => s + 1);
      toast.success("Chính xác!");
    } else {
      toast.error(`Đáp án: ${currentWord.word}`);
    }

    setShowResult(true);
  }

  function handleNext() {
    setEndTime(Date.now());

    if (currentIndex < words.length - 1) {
      setCurrentIndex((i) => i + 1);
      setUserInput("");
      setShowResult(false);
    } else {
      setIsComplete(true);
    }
  }

  function handleSpeak() {
    if (currentWord) {
      speak(currentWord.word);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !showResult) {
      handleCheck();
    }
    if (e.key === "Enter" && showResult) {
      handleNext();
    }
  }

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
              <div className="text-6xl mb-4">⌨️</div>
              <h1 className="text-2xl font-bold mb-4">Hoàn thành!</h1>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div>
                  <p className="text-3xl font-bold text-primary">{score}/{words.length}</p>
                  <p className="text-sm text-muted-foreground">Điểm</p>
                </div>
                {accuracy !== null && (
                  <div>
                    <p className="text-3xl font-bold text-green-500">{accuracy}%</p>
                    <p className="text-sm text-muted-foreground">Độ chính xác</p>
                  </div>
                )}
                {wpm !== null && (
                  <div>
                    <p className="text-3xl font-bold text-blue-500">{wpm}</p>
                    <p className="text-sm text-muted-foreground">Từ/phút</p>
                  </div>
                )}
              </div>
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

  if (!currentWord) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Không có từ nào.</p>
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
              Từ {currentIndex + 1}/{words.length}
            </span>
            <Badge variant="outline">Gõ từ</Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-center text-xl">
              Gõ từ tiếng Anh tương ứng với nghĩa
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-2xl font-bold mb-2">{currentWord.meaning}</p>
            <p className="text-sm text-muted-foreground mb-2">
              {currentWord.phonetic}
            </p>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSpeak}
            >
              <Volume2 className="w-5 h-5" />
            </Button>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground shrink-0">Từ của bạn:</span>
              <Input
                ref={inputRef}
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập từ tiếng Anh..."
                disabled={showResult}
                className={
                  showResult
                    ? normalizeAnswer(userInput) === normalizeAnswer(currentWord.word)
                      ? "border-green-500"
                      : "border-red-500"
                    : ""
                }
                autoFocus
              />
              {showResult && (
                normalizeAnswer(userInput) === normalizeAnswer(currentWord.word) ? (
                  <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-500 shrink-0" />
                )
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Nhấn Enter để kiểm tra
            </p>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          {!showResult ? (
            <Button
              className="flex-1"
              onClick={handleCheck}
              disabled={!userInput.trim()}
            >
              Kiểm tra
            </Button>
          ) : (
            <Button className="flex-1" onClick={handleNext}>
              {currentIndex < words.length - 1 ? (
                <>
                  Tiếp theo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              ) : (
                "Hoàn thành"
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
