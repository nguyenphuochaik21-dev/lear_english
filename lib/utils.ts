import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format số theo locale vi-VN
 */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat("vi-VN").format(n);
}

/**
 * Rút gọn thời gian đã học: 25 phút, 1 giờ 30 phút
 */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} phút`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (m === 0) return `${h} giờ`;
  return `${h} giờ ${m} phút`;
}

/**
 * Format ngày theo locale vi-VN, ví dụ "Thứ 2, 09/08/2026"
 */
export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

/**
 * Rút gọn chữ cái đầu cho avatar
 */
export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Tạo slug an toàn từ chuỗi (cho từ vựng, bài học)
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Chuyển đổi từ tiếng Việt có dấu -> không dấu (hỗ trợ tìm kiếm)
 */
export function removeDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

/**
 * Lấy ngày bắt đầu (00:00) của một ngày
 */
export function startOfDay(date: Date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Kiểm tra 2 ngày có cùng ngày không
 */
export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Tính số ngày streak liên tiếp từ danh sách các ngày đã học (ngược từ hôm nay)
 */
export function computeStreak(studyDates: Date[]): number {
  if (studyDates.length === 0) return 0;
  const days = new Set(
    studyDates.map((d) => {
      const x = new Date(d);
      x.setHours(0, 0, 0, 0);
      return x.getTime();
    })
  );

  let streak = 0;
  const today = startOfDay();
  let cursor = today;
  // Nếu hôm nay chưa học, vẫn tính streak nếu hôm qua có học
  if (!days.has(cursor.getTime())) {
    cursor = new Date(today);
    cursor.setDate(cursor.getDate() - 1);
  }
  while (days.has(cursor.getTime())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Phân trang mảng (server-side)
 */
export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  return items.slice((page - 1) * pageSize, page * pageSize);
}

/**
 * Làm tròn % chính xác
 */
export function roundPercent(value: number): number {
  return Math.round(value * 100) / 100;
}
