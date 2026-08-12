"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface OrderSentence {
  id: string;
  words: string[];
  correctSentence: string;
  meaning: string;
}

export default function OrderPracticePage() {
  const router = useRouter();
  const [sentences, setSentences] = useState<OrderSentence[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userOrder, setUserOrder] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/practice/order?limit=8");
        const data = await res.json();
        if (data.questions?.length > 0) {
          const formatted = data.questions.map((q: { id: string; shuffledWords: string[]; correctOrder: string[]; translation: string; word: string }) => ({
            id: q.id,
            words: q.shuffledWords,
            correctSentence: q.correctOrder.join(" "),
            meaning: q.translation,
          }));
          setSentences(formatted);
        } else {
          const fallback = generateFallbackSentences();
          setSentences(fallback);
          setUserOrder(shuffleArray([...fallback[0].words]));
        }
      } catch {
        const fallback = generateFallbackSentences();
        setSentences(fallback);
        setUserOrder(shuffleArray([...fallback[0].words]));
      }
      setLoading(false);
    }
    load();
  }, []);

  function generateFallbackSentences(): OrderSentence[] {
    return [
      {
        id: "1",
        words: ["I", "am", "learning", "English"],
        correctSentence: "I am learning English",
        meaning: "Tôi đang học tiếng Anh",
      },
      {
        id: "2",
        words: ["The", "developer", "deployed", "the", "app"],
        correctSentence: "The developer deployed the app",
        meaning: "Lập trình viên đã triển khai ứng dụng",
      },
      {
        id: "3",
        words: ["We", "need", "to", "debug", "this", "code"],
        correctSentence: "We need to debug this code",
        meaning: "Chúng ta cần gỡ lỗi đoạn code này",
      },
      {
        id: "4",
        words: ["She", "created", "a", "new", "branch"],
        correctSentence: "She created a new branch",
        meaning: "Cô ấy đã tạo một branch mới",
      },
      {
        id: "5",
        words: ["The", "function", "returns", "a", "value"],
        correctSentence: "The function returns a value",
        meaning: "Hàm trả về một giá trị",
      },
      {
        id: "6",
        words: ["The", "server", "handles", "client", "requests"],
        correctSentence: "The server handles client requests",
        meaning: "Máy chủ xử lý yêu cầu từ client",
      },
      {
        id: "7",
        words: ["I", "push", "my", "changes", "to", "GitHub"],
        correctSentence: "I push my changes to GitHub",
        meaning: "Tôi đẩy các thay đổi lên GitHub",
      },
      {
        id: "8",
        words: ["Please", "merge", "this", "pull", "request"],
        correctSentence: "Please merge this pull request",
        meaning: "Hãy merge pull request này",
      },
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

  const currentSentence = sentences[currentIndex];
  const progress = ((currentIndex + 1) / sentences.length) * 100;

  function handleWordClick(word: string) {
    if (showResult) return;

    setUserOrder((prev) => {
      const newOrder = prev.filter((w) => w !== word);
      return [...newOrder, word];
    });
  }

  function handleRemoveWord(index: number) {
    if (showResult) return;

    setUserOrder((prev) => {
      const newOrder = [...prev];
      newOrder.splice(index, 1);
      return newOrder;
    });
  }

  function handleShuffle() {
    setUserOrder(shuffleArray([...currentSentence.words]));
  }

  function handleCheck() {
    if (!currentSentence) return;

    const userSentence = userOrder.join(" ");
    const correct = userSentence === currentSentence.correctSentence;

    if (correct) {
      setScore((s) => s + 1);
      toast.success("Chính xác!");
    } else {
      toast.error("Chưa đúng, thử lại!");
    }

    setShowResult(true);
  }

  function handleNext() {
    if (currentIndex < sentences.length - 1) {
      const nextSentence = sentences[currentIndex + 1];
      setCurrentIndex((i) => i + 1);
      setUserOrder(shuffleArray([...nextSentence.words]));
      setShowResult(false);
    } else {
      setIsComplete(true);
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
    const percentage = Math.round((score / sentences.length) * 100);
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <MainNav />
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card>
            <CardContent className="pt-8 text-center">
              <div className="text-6xl mb-4">
                {percentage >= 80 ? "🎉" : percentage >= 60 ? "👍" : "💪"}
              </div>
              <h1 className="text-2xl font-bold mb-2">Hoàn thành!</h1>
              <p className="text-4xl font-bold text-primary mb-2">
                {score}/{sentences.length}
              </p>
              <p className="text-muted-foreground mb-6">
                Độ chính xác: {percentage}%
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

  if (!currentSentence) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Không có câu nào.</p>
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
              Câu {currentIndex + 1}/{sentences.length}
            </span>
            <Badge variant="outline">Sắp xếp câu</Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-center text-xl">
              Sắp xếp các từ thành câu đúng
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-lg text-muted-foreground mb-2">
              {currentSentence.meaning}
            </p>
          </CardContent>
        </Card>

        {/* User's answer area */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Câu của bạn:</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShuffle}
                disabled={showResult}
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Xáo trộn
              </Button>
            </div>
            <div className="min-h-[60px] p-3 border-2 border-dashed border-border rounded-lg flex flex-wrap gap-2 items-center">
              {userOrder.length === 0 ? (
                <span className="text-muted-foreground text-sm">
                  Nhấn vào từ bên dưới để xây dựng câu
                </span>
              ) : (
                userOrder.map((word, index) => (
                  <Button
                    key={`${word}-${index}`}
                    variant="secondary"
                    size="sm"
                    onClick={() => handleRemoveWord(index)}
                    disabled={showResult}
                    className={
                      showResult && word === currentSentence.correctSentence.split(" ")[index]
                        ? "bg-green-500/20 border-green-500"
                        : showResult
                        ? "bg-red-500/20 border-red-500"
                        : ""
                    }
                  >
                    {word}
                  </Button>
                ))
              )}
              {showResult && (
                userOrder.join(" ") === currentSentence.correctSentence ? (
                  <CheckCircle2 className="w-6 h-6 text-green-500 ml-2" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-500 ml-2" />
                )
              )}
            </div>
            {showResult && userOrder.join(" ") !== currentSentence.correctSentence && (
              <p className="text-sm text-green-500 mt-2">
                Đáp án: {currentSentence.correctSentence}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Available words */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <span className="text-sm text-muted-foreground mb-2 block">
              Các từ có sẵn:
            </span>
            <div className="flex flex-wrap gap-2">
              {currentSentence.words.map((word, index) => {
                const isUsed = userOrder.includes(word);
                return (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleWordClick(word)}
                    disabled={isUsed || showResult}
                    className={isUsed ? "opacity-30" : ""}
                  >
                    {word}
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          {!showResult ? (
            <Button
              className="flex-1"
              onClick={handleCheck}
              disabled={userOrder.length !== currentSentence.words.length}
            >
              Kiểm tra
            </Button>
          ) : (
            <Button className="flex-1" onClick={handleNext}>
              {currentIndex < sentences.length - 1 ? (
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
