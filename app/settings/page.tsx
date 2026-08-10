"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { MainNav } from "@/components/layout/main-nav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  User,
  Bell,
  Shield,
  Palette,
  Target,
  Save,
} from "lucide-react";
import { toast } from "sonner";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const DAILY_GOALS = [5, 10, 15, 20, 30, 50];
const PURPOSES = [
  { value: "giao tiếp", label: "Giao tiếp cơ bản" },
  { value: "công việc", label: "Công việc" },
  { value: "IT", label: "IT / Công nghệ" },
  { value: "phỏng vấn", label: "Phỏng vấn xin việc" },
  { value: "tài liệu", label: "Đọc tài liệu" },
  { value: "toàn diện", label: "Học toàn diện" },
];

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const [saving, setSaving] = useState(false);

  const [settings, setSettings] = useState({
    name: session?.user?.name ?? "",
    email: session?.user?.email ?? "",
    level: "A2",
    dailyGoal: 10,
    purpose: "toàn diện",
    theme: "system",
    reminderEnabled: false,
    reminderTime: "20:00",
  });

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        toast.success("Đã lưu cài đặt!");
      } else {
        toast.error("Lưu thất bại");
      }
    } catch {
      toast.error("Đã xảy ra lỗi");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <MainNav />

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="w-6 h-6" />
            Cài đặt
          </h1>
        </div>

        <div className="space-y-6">
          {/* Profile */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4" />
                Hồ sơ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Tên hiển thị</Label>
                <Input
                  value={settings.name}
                  onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  value={settings.email}
                  disabled
                  className="mt-1.5"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Email không thể thay đổi
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Learning */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="w-4 h-4" />
                Học tập
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Trình độ hiện tại</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {LEVELS.map((level) => (
                    <button
                      key={level}
                      onClick={() => setSettings({ ...settings, level })}
                      className={`px-3 py-1.5 rounded-md border text-sm font-medium transition-all ${
                        settings.level === level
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
                      onClick={() => setSettings({ ...settings, dailyGoal: goal })}
                      className={`px-3 py-1.5 rounded-md border text-sm font-medium transition-all ${
                        settings.dailyGoal === goal
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:border-primary/30"
                      }`}
                    >
                      {goal} từ/ngày
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Mục đích học</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {PURPOSES.map((p) => (
                    <button
                      key={p.value}
                      onClick={() => setSettings({ ...settings, purpose: p.value })}
                      className={`px-3 py-2 rounded-md border text-sm text-left transition-all ${
                        settings.purpose === p.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:border-primary/30"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Appearance */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Giao diện
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Chế độ hiển thị</Label>
                <div className="flex gap-2 mt-2">
                  {["light", "dark", "system"].map((theme) => (
                    <button
                      key={theme}
                      onClick={() => setSettings({ ...settings, theme })}
                      className={`px-4 py-2 rounded-md border text-sm font-medium capitalize transition-all ${
                        settings.theme === theme
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:border-primary/30"
                      }`}
                    >
                      {theme === "light" ? "Sáng" : theme === "dark" ? "Tối" : "Hệ thống"}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bell className="w-4 h-4" />
                Thông báo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Nhắc nhở học tập</p>
                  <p className="text-xs text-muted-foreground">
                    Nhận thông báo mỗi ngày để không quên học
                  </p>
                </div>
                <Switch
                  checked={settings.reminderEnabled}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, reminderEnabled: checked })
                  }
                />
              </div>
              {settings.reminderEnabled && (
                <div>
                  <Label>Giờ nhắc nhở</Label>
                  <Input
                    type="time"
                    value={settings.reminderTime}
                    onChange={(e) =>
                      setSettings({ ...settings, reminderTime: e.target.value })
                    }
                    className="mt-1.5 w-32"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving} size="lg">
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
