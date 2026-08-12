"use client";

import { useState, useEffect } from "react";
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

interface FillQuestion {
  id: string;
  sentence: string;
  answer: string;
  word: string;
  phonetic: string;
}

export default function FillPracticePage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<FillQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  function generateFallbackQuestions(): FillQuestion[] {
    return [
      { id: "1", word: "deploy", sentence: "We need to ______ the application to production.", answer: "deploy", phonetic: "/dɪˈplɔɪ/" },
      { id: "2", word: "debug", sentence: "The developer spent hours trying to ______ the code.", answer: "debug", phonetic: "/diːˈbʌɡ/" },
      { id: "3", word: "compile", sentence: "You must ______ the source code before running it.", answer: "compile", phonetic: "/kəmˈpaɪl/" },
      { id: "4", word: "merge", sentence: "Let's ______ this branch with the main branch.", answer: "merge", phonetic: "/mɜːrdʒ/" },
      { id: "5", word: "commit", sentence: "Remember to ______ your changes before pushing.", answer: "commit", phonetic: "/kəˈmɪt/" },
      { id: "6", word: "function", sentence: "A ______ is a reusable block of code.", answer: "function", phonetic: "/ˈfʌŋkʃən/" },
      { id: "7", word: "variable", sentence: "We declare a ______ to store data.", answer: "variable", phonetic: "/ˈveəriəbl/" },
      { id: "8", word: "array", sentence: "An ______ can hold multiple values.", answer: "array", phonetic: "/əˈreɪ/" },
      { id: "9", word: "loop", sentence: "Use a ______ to repeat code.", answer: "loop", phonetic: "/luːp/" },
      { id: "10", word: "server", sentence: "The ______ handles client requests.", answer: "server", phonetic: "/ˈsɜːrvər/" },
    ];
  }

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/practice/fill?limit=10");
        const data = await res.json();
        if (data.questions?.length > 0) {
          setQuestions(data.questions);
        } else {
          setQuestions(generateFallbackQuestions());
        }
      } catch {
        setQuestions(generateFallbackQuestions());
      }
      setLoading(false);
    }
    load();
  }, []);

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  function normalizeAnswer(str: string): string {
    return str.toLowerCase().trim().replace(/[.!?]$/, "");
  }

  function handleCheck() {
    if (!userAnswer.trim() || !currentQuestion) return;

    const correct = normalizeAnswer(userAnswer) === normalizeAnswer(currentQuestion.answer);

    if (correct) {
      setScore((s) => s + 1);
      toast.success("Chính xác! +1 điểm");
    } else {
      toast.error(`Đáp án đúng: ${currentQuestion.answer}`);
    }

    setShowResult(true);
  }

  function handleNext() {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setUserAnswer("");
      setShowResult(false);
    } else {
      setIsComplete(true);
    }
  }

  function handleSpeak() {
    if (currentQuestion) {
      speak(currentQuestion.word);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Đang tải câu hỏi...</div>
      </div>
    );
  }

  if (isComplete) {
    const percentage = Math.round((score / questions.length) * 100);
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
                {score}/{questions.length}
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

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Không có câu hỏi nào.</p>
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
              Câu {currentIndex + 1}/{questions.length}
            </span>
            <Badge variant="outline">Điền khuyết</Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-center text-xl">
              Điền từ còn thiếu vào câu
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSpeak}
              className="mb-4"
            >
              <Volume2 className="w-5 h-5" />
            </Button>
            <p className="text-sm text-muted-foreground mb-2">
              {currentQuestion.phonetic}
            </p>
            <p className="text-lg italic">
              &quot;{currentQuestion.sentence}&quot;
            </p>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground shrink-0">Từ cần điền:</span>
              <Input
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !showResult) {
                    handleCheck();
                  }
                }}
                placeholder="Nhập từ tiếng Anh..."
                disabled={showResult}
                className={
                  showResult
                    ? normalizeAnswer(userAnswer) === normalizeAnswer(currentQuestion.answer)
                      ? "border-green-500"
                      : "border-red-500"
                    : ""
                }
                autoFocus
              />
              {showResult && (
                normalizeAnswer(userAnswer) === normalizeAnswer(currentQuestion.answer) ? (
                  <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-500 shrink-0" />
                )
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          {!showResult ? (
            <Button
              className="flex-1"
              onClick={handleCheck}
              disabled={!userAnswer.trim()}
            >
              Kiểm tra
            </Button>
          ) : (
            <Button className="flex-1" onClick={handleNext}>
              {currentIndex < questions.length - 1 ? (
                <>
                  Tiếp tục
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
