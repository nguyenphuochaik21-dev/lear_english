"use client";

import { useState } from "react";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Target,
  Flame,
  Trophy,
  Zap,
  CheckCircle2,
  Calendar,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const DAILY_GOALS = [5, 10, 15, 20, 30, 50];

const PRESET_GOALS = [
  {
    id: "basic",
    name: "Người mới bắt đầu",
    description: "Học 5-10 từ mới mỗi ngày, tập trung vào từ cơ bản",
    level: "A1",
    dailyGoal: 5,
    duration: "3 tháng",
    targetWords: 450,
  },
  {
    id: "intermediate",
    name: "Học viên trung cấp",
    description: "Học 10-20 từ mỗi ngày, mở rộng vốn từ vựng",
    level: "B1",
    dailyGoal: 15,
    duration: "6 tháng",
    targetWords: 2700,
  },
  {
    id: "advanced",
    name: "Người học nâng cao",
    description: "Học 20-30 từ mỗi ngày, hướng tới trình độ cao",
    level: "B2",
    dailyGoal: 25,
    duration: "6 tháng",
    targetWords: 4500,
  },
  {
    id: "it-specialist",
    name: "Chuyên gia IT",
    description: "Học 15-20 từ IT mỗi ngày, trong đó có 1000 từ chuyên ngành",
    level: "B1",
    dailyGoal: 15,
    duration: "4 tháng",
    targetWords: 1800,
    itFocus: true,
  },
];

export default function GoalsPage() {
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [customGoal, setCustomGoal] = useState({
    level: "A2",
    dailyGoal: 10,
    targetDate: "",
  });

  async function handleSetGoal(goalId: string) {
    const goal = PRESET_GOALS.find((g) => g.id === goalId);
    if (!goal) return;

    try {
      await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level: goal.level,
          dailyGoal: goal.dailyGoal,
          targetWords: goal.targetWords,
        }),
      });
      toast.success("Đã đặt mục tiêu!");
      setSelectedGoal(goalId);
    } catch {
      toast.error("Lỗi khi lưu mục tiêu");
    }
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Target className="w-8 h-8 text-primary" />
            Mục tiêu học tập
          </h1>
          <p className="text-muted-foreground mt-1">
            Đặt mục tiêu và theo dõi tiến độ học tập của bạn
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Flame, label: "Streak hiện tại", value: "0 ngày", color: "text-orange-500", bg: "bg-orange-500/10" },
            { icon: Zap, label: "Từ đã học", value: "0 từ", color: "text-primary", bg: "bg-primary/10" },
            { icon: Trophy, label: "Mục tiêu ngày", value: "10 từ", color: "text-green-500", bg: "bg-green-500/10" },
            { icon: TrendingUp, label: "Tiến độ", value: "0%", color: "text-blue-500", bg: "bg-blue-500/10" },
          ].map((item) => (
            <Card key={item.label}>
              <CardContent className="pt-6">
                <div className={`w-10 h-10 rounded-lg ${item.bg} flex items-center justify-center mb-3`}>
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <div className="text-2xl font-bold">{item.value}</div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Preset Goals */}
        <h2 className="text-xl font-bold mb-4">Chọn mục tiêu phù hợp</h2>
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {PRESET_GOALS.map((goal) => (
            <Card
              key={goal.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedGoal === goal.id
                  ? "border-primary bg-primary/5"
                  : "hover:border-primary/30"
              }`}
              onClick={() => handleSetGoal(goal.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{goal.name}</CardTitle>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="outline">{goal.level}</Badge>
                      <Badge variant="secondary">{goal.dailyGoal} từ/ngày</Badge>
                      {goal.itFocus && (
                        <Badge variant="secondary">IT</Badge>
                      )}
                    </div>
                  </div>
                  {selectedGoal === goal.id && (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  {goal.description}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    {goal.duration}
                  </span>
                  <span className="font-medium">
                    Mục tiêu: {goal.targetWords} từ
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Custom Goal */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Hoặc đặt mục tiêu tùy chỉnh</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Trình độ mục tiêu</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {LEVELS.map((level) => (
                  <button
                    key={level}
                    onClick={() => setCustomGoal({ ...customGoal, level })}
                    className={`px-4 py-2 rounded-md border text-sm font-medium transition-all ${
                      customGoal.level === level
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/30"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>Mục tiêu hằng ngày</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {DAILY_GOALS.map((goal) => (
                  <button
                    key={goal}
                    onClick={() => setCustomGoal({ ...customGoal, dailyGoal: goal })}
                    className={`px-4 py-2 rounded-md border text-sm font-medium transition-all ${
                      customGoal.dailyGoal === goal
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/30"
                    }`}
                  >
                    {goal} từ/ngày
                  </button>
                ))}
              </div>
            </div>

            <Button
              onClick={() => {
                toast.success("Đã lưu mục tiêu tùy chỉnh!");
              }}
            >
              Lưu mục tiêu tùy chỉnh
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
