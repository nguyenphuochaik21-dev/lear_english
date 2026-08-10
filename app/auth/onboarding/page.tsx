"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Brain, Target, Zap, ArrowRight, ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const levels = [
  { value: "A1", label: "A1", name: "Người mới bắt đầu", description: "Bạn mới học tiếng Anh hoặc biết vài từ cơ bản" },
  { value: "A2", label: "A2", name: "Sơ cấp", description: "Giao tiếp được trong các tình huống đơn giản" },
  { value: "B1", label: "B1", name: "Trung cấp", description: "Tự tin giao tiếp, đọc được văn bản thông thường" },
  { value: "B2", label: "B2", name: "Trung cấp cao", description: "Nói lưu loát, hiểu nhiều chủ đề phức tạp" },
  { value: "C1", label: "C1", name: "Nâng cao", description: "Sử dụng tiếng Anh thành thạo trong công việc/học tập" },
  { value: "C2", label: "C2", name: "Thành thạo", description: "Ngang hàng người bản ngữ" },
];

const purposes = [
  { value: "giao tiếp", label: "Giao tiếp", icon: "💬", description: "Nói chuyện với người nước ngoài, du lịch" },
  { value: "công việc", label: "Công việc", icon: "💼", description: "Email, họp, thuyết trình chuyên nghiệp" },
  { value: "IT", label: "IT / Công nghệ", icon: "💻", description: "Đọc tài liệu, giao tiếp trong dự án công nghệ" },
  { value: "phỏng vấn", label: "Phỏng vấn", icon: "🎯", description: "Chuẩn bị cho các buổi phỏng vấn xin việc" },
  { value: "tài liệu", label: "Đọc tài liệu", icon: "📄", description: "Sách, bài báo, tài liệu kỹ thuật" },
  { value: "toàn diện", label: "Học toàn diện", icon: "🌟", description: "Phát triển mọi kỹ năng tiếng Anh" },
];

const dailyGoals = [
  { value: 5, label: "5 từ/ngày", description: "Nhẹ nhàng, dễ duy trì" },
  { value: 10, label: "10 từ/ngày", description: "Cân bằng tốt" },
  { value: 20, label: "20 từ/ngày", description: "Năng suất cao" },
  { value: 30, label: "30 từ/ngày", description: "Rất nỗ lực" },
  { value: 50, label: "50 từ/ngày", description: "Chuyên sâu" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState({
    level: "A2",
    purpose: "",
    dailyGoal: 10,
  });

  const steps = [
    { title: "Trình độ của bạn", subtitle: "Bạn đánh giá trình độ tiếng Anh hiện tại ở mức nào?" },
    { title: "Mục tiêu học tập", subtitle: "Mục đích chính bạn học tiếng Anh là gì?" },
    { title: "Mục tiêu hàng ngày", subtitle: "Bạn có thể học bao nhiêu từ mới mỗi ngày?" },
  ];

  async function handleNext() {
    if (step < steps.length - 1) {
      setStep(step + 1);
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("level", data.level);
      formData.append("purpose", data.purpose);
      formData.append("dailyGoal", data.dailyGoal.toString());

      const res = await fetch("/api/auth/onboarding", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-primary/5 to-background">
      <div className="w-full max-w-2xl">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 font-bold text-xl mb-8">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-primary-foreground" />
          </div>
          <span>EngLearn</span>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-2 rounded-full transition-all",
                i <= step ? "w-8 bg-primary" : "w-2 bg-muted"
              )}
            />
          ))}
        </div>

        {/* Step Content */}
        <Card className="shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{steps[step].title}</CardTitle>
            <CardDescription className="text-base mt-2">
              {steps[step].subtitle}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Step 1: Level */}
            {step === 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {levels.map((lvl) => (
                  <button
                    key={lvl.value}
                    onClick={() => setData({ ...data, level: lvl.value })}
                    className={cn(
                      "p-4 rounded-xl border-2 text-left transition-all hover:border-primary/50",
                      data.level === lvl.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/30"
                    )}
                  >
                    <div className="text-2xl font-bold mb-1">{lvl.label}</div>
                    <div className="text-sm font-medium">{lvl.name}</div>
                    <div className="text-xs text-muted-foreground mt-1 leading-tight">
                      {lvl.description}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 2: Purpose */}
            {step === 1 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {purposes.map((p) => (
                  <button
                    key={p.value}
                    onClick={() => setData({ ...data, purpose: p.value })}
                    className={cn(
                      "p-4 rounded-xl border-2 text-left transition-all hover:border-primary/50",
                      data.purpose === p.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/30"
                    )}
                  >
                    <div className="text-2xl mb-1">{p.icon}</div>
                    <div className="text-sm font-medium">{p.label}</div>
                    <div className="text-xs text-muted-foreground mt-1 leading-tight">
                      {p.description}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 3: Daily Goal */}
            {step === 2 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {dailyGoals.map((goal) => (
                  <button
                    key={goal.value}
                    onClick={() => setData({ ...data, dailyGoal: goal.value })}
                    className={cn(
                      "p-4 rounded-xl border-2 text-left transition-all hover:border-primary/50",
                      data.dailyGoal === goal.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/30"
                    )}
                  >
                    <div className="text-sm font-bold">{goal.label}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {goal.description}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between mt-8">
              <Button
                variant="ghost"
                onClick={() => (step > 0 ? setStep(step - 1) : router.push("/dashboard"))}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {step > 0 ? "Quay lại" : "Bỏ qua"}
              </Button>
              <Button onClick={handleNext} disabled={isLoading || (step === 1 && !data.purpose)}>
                {isLoading ? (
                  "Đang lưu..."
                ) : step < steps.length - 1 ? (
                  <>
                    Tiếp tục
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                ) : (
                  <>
                    Hoàn tất
                    <Check className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
