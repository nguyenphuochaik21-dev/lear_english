/**
 * SM-2 Spaced Repetition Algorithm
 * Đây là implementation thực tế, không phải placeholder.
 *
 * Rating scale:
 * 0 = Again   → Quên hoàn toàn, reset
 * 1 = Hard    → Nhớ nhưng khó
 * 2 = Good    → Nhớ bình thường
 * 3 = Easy    → Nhớ dễ dàng
 */

export interface SRSResult {
  interval: number;       // số ngày đến lần ôn tiếp theo
  repetitions: number;    // số lần nhớ liên tiếp
  easeFactor: number;      // hệ số dễ (EF)
  nextReviewAt: Date;
}

export interface SRSInput {
  rating: number;          // 0-3
  repetitions: number;     // số lần đã nhớ liên tiếp trước đó
  easeFactor: number;      // EF hiện tại (mặc định 2.5)
  interval: number;        // khoảng cách hiện tại (ngày)
}

const MIN_EASE_FACTOR = 1.3;
const INITIAL_EASE_FACTOR = 2.5;

/**
 * Tính toán khoảng cách ôn tập tiếp theo theo thuật toán SM-2
 */
export function calculateSRS(input: SRSInput): SRSResult {
  const { rating, repetitions, easeFactor, interval } = input;

  let newEF = easeFactor;
  let newReps = repetitions;
  let newInterval = interval;

  if (rating >= 2) {
    // Nhớ được - tăng repetitions và tính lại interval
    if (newReps === 0) {
      newInterval = 1;
    } else if (newReps === 1) {
      newInterval = 6;
    } else {
      newInterval = Math.round(interval * easeFactor);
    }
    newReps += 1;
  } else {
    // Không nhớ - reset về 0
    newReps = 0;
    newInterval = 1;
  }

  // Cập nhật ease factor dựa trên rating
  // EF' = EF + (0.1 - (3 - rating) * (0.08 + (3 - rating) * 0.02))
  newEF = easeFactor + (0.1 - (3 - rating) * (0.08 + (3 - rating) * 0.02));

  // Đảm bảo EF không thấp hơn 1.3
  newEF = Math.max(MIN_EASE_FACTOR, newEF);

  // Capping interval (tối đa 365 ngày)
  newInterval = Math.min(newInterval, 365);

  const nextReviewAt = new Date();
  nextReviewAt.setDate(nextReviewAt.getDate() + newInterval);
  nextReviewAt.setHours(0, 0, 0, 0);

  return {
    interval: newInterval,
    repetitions: newReps,
    easeFactor: Math.round(newEF * 100) / 100, // làm tròn 2 chữ số
    nextReviewAt,
  };
}

/**
 * Phân loại trạng thái từ vựng dựa trên kết quả SRS
 */
export function classifyWordStatus(
  interval: number,
  repetitions: number
): "NEW" | "LEARNING" | "REVIEW" | "MASTERED" {
  if (repetitions === 0) return "NEW";
  if (interval < 7) return "LEARNING";
  if (interval >= 21) return "MASTERED"; // 3 tuần → đã thuộc
  return "REVIEW";
}

/**
 * Lấy số từ cần review hôm nay cho một user
 */
export function getTodayReviewCount(
  userVocabulary: Array<{
    nextReviewAt: Date | string | null;
    status: string;
  }>
): {
  overdue: number;
  dueToday: number;
  newAvailable: number;
} {
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  let overdue = 0;
  let dueToday = 0;

  for (const uv of userVocabulary) {
    if (!uv.nextReviewAt) continue;

    const reviewDate = new Date(uv.nextReviewAt);

    if (reviewDate < todayStart) {
      overdue++;
    } else if (reviewDate >= todayStart && reviewDate <= todayEnd) {
      dueToday++;
    }
  }

  const newCount = userVocabulary.filter((uv) => uv.status === "NEW").length;
  const learningCount = userVocabulary.filter((uv) => uv.status === "LEARNING").length;

  return {
    overdue,
    dueToday,
    newAvailable: Math.min(newCount + learningCount, 20), // giới hạn 20 từ mới/ngày
  };
}

/**
 * Tính XP cơ bản cho một lần ôn tập
 */
export function calculateReviewXP(
  rating: number,
  interval: number,
  responseTimeMs?: number
): number {
  let baseXP = 5; // base XP cho mỗi lần ôn

  // Bonus cho rating cao
  if (rating === 3) baseXP += 5;
  else if (rating === 2) baseXP += 2;

  // Bonus cho từ khó (interval cao hơn)
  if (interval > 7) baseXP += Math.min(Math.floor(interval / 7), 5);

  // Bonus cho trả lời nhanh (dưới 3 giây)
  if (responseTimeMs && responseTimeMs < 3000) baseXP += 2;

  // Penalty cho trả lời chậm (trên 15 giây)
  if (responseTimeMs && responseTimeMs > 15000) baseXP = Math.max(baseXP - 2, 1);

  return baseXP;
}

/**
 * Tính XP cho việc học từ mới
 */
export function calculateNewWordXP(): number {
  return 10; // 10 XP cho mỗi từ mới
}
