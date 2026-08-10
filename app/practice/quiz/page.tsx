"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, ArrowRight, Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";
import { toast } from "sonner";

interface Question {
  id: string;
  word: string;
  meaning: string;
  phonetic: string;
  options: { text: string; isCorrect: boolean }[];
}

export default function QuizPracticePage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  async function fetchQuestions() {
    try {
      const res = await fetch("/api/practice/quiz");
      const data = await res.json();
      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
      } else {
        // Demo data if no words in database
        setQuestions(generateDemoQuestions());
      }
    } catch {
      setQuestions(generateDemoQuestions());
    }
    setLoading(false);
  }

  function generateDemoQuestions(): Question[] {
    return [
      {
        id: "1",
        word: "achieve",
        meaning: "đạt được",
        phonetic: "/əˈtʃiːv/",
        options: [
          { text: "đạt được", isCorrect: true },
          { text: "thất bại", isCorrect: false },
          { text: "bắt đầu", isCorrect: false },
          { text: "kết thúc", isCorrect: false },
        ],
      },
      {
        id: "2",
        word: "algorithm",
        meaning: "thuật toán",
        phonetic: "/ˈælɡərɪðəm/",
        options: [
          { text: "phần mềm", isCorrect: false },
          { text: "thuật toán", isCorrect: true },
          { text: "phần cứng", isCorrect: false },
          { text: "dữ liệu", isCorrect: false },
        ],
      },
      {
        id: "3",
        word: "deploy",
        meaning: "triển khai",
        phonetic: "/dɪˈplɔɪ/",
        options: [
          { text: "xóa", isCorrect: false },
          { text: "sửa đổi", isCorrect: false },
          { text: "triển khai", isCorrect: true },
          { text: "kiểm tra", isCorrect: false },
        ],
      },
      {
        id: "4",
        word: "function",
        meaning: "chức năng / hàm",
        phonetic: "/ˈfʌŋkʃən/",
        options: [
          { text: "biến", isCorrect: false },
          { text: "lớp", isCorrect: false },
          { text: "hàm", isCorrect: true },
          { text: "đối tượng", isCorrect: false },
        ],
      },
      {
        id: "5",
        word: "variable",
        meaning: "biến",
        phonetic: "/ˈveəriəbl/",
        options: [
          { text: "hằng số", isCorrect: false },
          { text: "biến", isCorrect: true },
          { text: "hàm", isCorrect: false },
          { text: "vòng lặp", isCorrect: false },
        ],
      },
    ];
  }

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  function handleSelectAnswer(optionText: string) {
    if (showResult) return;
    setSelectedAnswer(optionText);
  }

  function handleCheck() {
    if (!selectedAnswer || !currentQuestion) return;

    const correct = currentQuestion.options.find(
      (o) => o.text === selectedAnswer
    )?.isCorrect;

    if (correct) {
      setScore((s) => s + 1);
      toast.success("Chính xác! +1 điểm");
    } else {
      toast.error("Sai rồi!");
    }

    setShowResult(true);
  }

  function handleNext() {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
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
            <Badge variant="outline">Trắc nghiệm</Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-center text-xl">
              Từ này nghĩa là gì?
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="text-3xl font-bold">{currentQuestion.word}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSpeak}
                className="shrink-0"
              >
                <Volume2 className="w-5 h-5" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              {currentQuestion.phonetic}
            </p>
          </CardContent>
        </Card>

        <div className="space-y-3 mb-6">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === option.text;
            const isCorrectAnswer = option.isCorrect;

            let className = "w-full justify-start text-left h-auto py-4";
            if (showResult) {
              if (isCorrectAnswer) {
                className += " bg-green-500/20 border-green-500";
              } else if (isSelected && !isCorrectAnswer) {
                className += " bg-red-500/20 border-red-500";
              }
            } else if (isSelected) {
              className += " bg-primary/10 border-primary";
            }

            return (
              <Button
                key={index}
                variant="outline"
                className={className}
                onClick={() => handleSelectAnswer(option.text)}
                disabled={showResult}
              >
                <span className="mr-3 font-medium">{String.fromCharCode(65 + index)}.</span>
                <span className="flex-1">{option.text}</span>
                {showResult && isCorrectAnswer && (
                  <CheckCircle2 className="w-5 h-5 text-green-500 ml-2" />
                )}
                {showResult && isSelected && !isCorrectAnswer && (
                  <XCircle className="w-5 h-5 text-red-500 ml-2" />
                )}
              </Button>
            );
          })}
        </div>

        <div className="flex gap-3">
          {!showResult ? (
            <Button
              className="flex-1"
              onClick={handleCheck}
              disabled={!selectedAnswer}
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
