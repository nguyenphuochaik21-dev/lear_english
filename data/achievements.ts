export interface AchievementSeed {
  slug: string;
  name: string;
  nameVi: string;
  description: string;
  icon: string;
  conditionType:
    | "STREAK_DAYS"
    | "WORDS_LEARNED"
    | "REVIEWS_COMPLETED"
    | "LESSONS_COMPLETED"
    | "XP_TOTAL"
    | "IT_WORDS_LEARNED"
    | "DAILY_GOAL_HIT"
    | "FAVORITES_COUNT";
  conditionValue: number;
  order: number;
}

export const ACHIEVEMENTS: AchievementSeed[] = [
  { slug: "first-word", name: "First Word", nameVi: "Bước chân đầu tiên", description: "Học từ vựng đầu tiên của bạn", icon: "🌱", conditionType: "WORDS_LEARNED", conditionValue: 1, order: 1 },
  { slug: "words-10", name: "Getting Started", nameVi: "Khởi đầu thuận lợi", description: "Học được 10 từ vựng", icon: "📚", conditionType: "WORDS_LEARNED", conditionValue: 10, order: 2 },
  { slug: "words-100", name: "Word Collector", nameVi: "Nhà sưu tầm từ vựng", description: "Học được 100 từ vựng", icon: "🗂️", conditionType: "WORDS_LEARNED", conditionValue: 100, order: 3 },
  { slug: "words-500", name: "Vocabulary Master", nameVi: "Bậc thầy từ vựng", description: "Học được 500 từ vựng", icon: "🏆", conditionType: "WORDS_LEARNED", conditionValue: 500, order: 4 },
  { slug: "words-1000", name: "Word Wizard", nameVi: "Phù thủy từ vựng", description: "Học được 1000 từ vựng", icon: "🧙", conditionType: "WORDS_LEARNED", conditionValue: 1000, order: 5 },
  { slug: "streak-3", name: "Warming Up", nameVi: "Khởi động chuỗi", description: "Duy trì streak 3 ngày liên tiếp", icon: "🔥", conditionType: "STREAK_DAYS", conditionValue: 3, order: 6 },
  { slug: "streak-7", name: "Weekly Warrior", nameVi: "Chiến binh tuần", description: "Duy trì streak 7 ngày liên tiếp", icon: "⚡", conditionType: "STREAK_DAYS", conditionValue: 7, order: 7 },
  { slug: "streak-30", name: "Unstoppable", nameVi: "Bất khả chiến bại", description: "Duy trì streak 30 ngày liên tiếp", icon: "🔥", conditionType: "STREAK_DAYS", conditionValue: 30, order: 8 },
  { slug: "reviews-50", name: "Reviewer", nameVi: "Người ôn tập chăm chỉ", description: "Hoàn thành 50 lượt ôn tập", icon: "🔁", conditionType: "REVIEWS_COMPLETED", conditionValue: 50, order: 9 },
  { slug: "reviews-500", name: "Review Machine", nameVi: "Cỗ máy ôn tập", description: "Hoàn thành 500 lượt ôn tập", icon: "🤖", conditionType: "REVIEWS_COMPLETED", conditionValue: 500, order: 10 },
  { slug: "lessons-5", name: "Lesson Explorer", nameVi: "Nhà thám hiểm bài học", description: "Hoàn thành 5 bài học", icon: "🗺️", conditionType: "LESSONS_COMPLETED", conditionValue: 5, order: 11 },
  { slug: "lessons-20", name: "Lesson Champion", nameVi: "Nhà vô địch bài học", description: "Hoàn thành 20 bài học", icon: "🥇", conditionType: "LESSONS_COMPLETED", conditionValue: 20, order: 12 },
  { slug: "xp-100", name: "Rising Star", nameVi: "Ngôi sao đang lên", description: "Đạt 100 XP", icon: "⭐", conditionType: "XP_TOTAL", conditionValue: 100, order: 13 },
  { slug: "xp-1000", name: "XP Machine", nameVi: "Cỗ máy XP", description: "Đạt 1000 XP", icon: "💎", conditionType: "XP_TOTAL", conditionValue: 1000, order: 14 },
  { slug: "it-beginner", name: "IT Beginner", nameVi: "Tân binh IT", description: "Học 20 từ chuyên ngành IT", icon: "💻", conditionType: "IT_WORDS_LEARNED", conditionValue: 20, order: 15 },
  { slug: "it-expert", name: "IT Expert", nameVi: "Chuyên gia IT", description: "Học 200 từ chuyên ngành IT", icon: "👨‍💻", conditionType: "IT_WORDS_LEARNED", conditionValue: 200, order: 16 },
  { slug: "goal-7", name: "Goal Crusher", nameVi: "Vượt mục tiêu", description: "Đạt mục tiêu hằng ngày 7 lần", icon: "🎯", conditionType: "DAILY_GOAL_HIT", conditionValue: 7, order: 17 },
  { slug: "favorite-10", name: "Collector", nameVi: "Người yêu thích", description: "Đánh dấu 10 từ yêu thích", icon: "❤️", conditionType: "FAVORITES_COUNT", conditionValue: 10, order: 18 },
];
