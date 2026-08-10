export interface CategorySeed {
  slug: string;
  name: string;
  nameVi: string;
  type: "COMMON" | "IT";
  description: string;
  icon: string;
  color: string;
  order: number;
}

/** Danh mục từ thông dụng */
export const COMMON_CATEGORIES: CategorySeed[] = [
  { slug: "basics", name: "Basic Words", nameVi: "Từ cơ bản", type: "COMMON", description: "Những từ vựng nền tảng đầu tiên cho người mới bắt đầu", icon: "Home", color: "#6366f1", order: 1 },
  { slug: "daily-life", name: "Daily Life", nameVi: "Đời sống hàng ngày", type: "COMMON", description: "Từ vựng về sinh hoạt, hoạt động hằng ngày", icon: "Sun", color: "#f59e0b", order: 2 },
  { slug: "people", name: "People & Family", nameVi: "Con người & gia đình", type: "COMMON", description: "Từ vựng về con người, quan hệ gia đình", icon: "Users", color: "#ec4899", order: 3 },
  { slug: "emotions", name: "Emotions", nameVi: "Cảm xúc", type: "COMMON", description: "Cảm xúc, trạng thái tâm lý", icon: "Heart", color: "#ef4444", order: 4 },
  { slug: "food", name: "Food & Drink", nameVi: "Ẩm thực", type: "COMMON", description: "Đồ ăn, thức uống, nấu ăn", icon: "Coffee", color: "#f97316", order: 5 },
  { slug: "travel", name: "Travel", nameVi: "Du lịch", type: "COMMON", description: "Du lịch, phương tiện, địa điểm", icon: "Plane", color: "#0ea5e9", order: 6 },
  { slug: "work", name: "Work & Career", nameVi: "Công việc", type: "COMMON", description: "Công việc, sự nghiệp, văn phòng", icon: "Briefcase", color: "#8b5cf6", order: 7 },
  { slug: "education", name: "Education", nameVi: "Giáo dục", type: "COMMON", description: "Học tập, trường lớp", icon: "GraduationCap", color: "#10b981", order: 8 },
  { slug: "health", name: "Health", nameVi: "Sức khỏe", type: "COMMON", description: "Sức khỏe, cơ thể, bệnh tật", icon: "Activity", color: "#22c55e", order: 9 },
  { slug: "nature", name: "Nature", nameVi: "Thiên nhiên", type: "COMMON", description: "Thiên nhiên, thời tiết, động vật", icon: "Leaf", color: "#84cc16", order: 10 },
  { slug: "time", name: "Time", nameVi: "Thời gian", type: "COMMON", description: "Thời gian, ngày tháng", icon: "Clock", color: "#14b8a6", order: 11 },
  { slug: "home", name: "Home & Living", nameVi: "Nhà cửa", type: "COMMON", description: "Nhà cửa, đồ đạc", icon: "House", color: "#a16207", order: 12 },
  { slug: "money", name: "Money & Shopping", nameVi: "Tiền bạc", type: "COMMON", description: "Tiền bạc, mua sắm", icon: "Banknote", color: "#eab308", order: 13 },
  { slug: "society", name: "Society & Media", nameVi: "Xã hội & truyền thông", type: "COMMON", description: "Xã hội, tin tức, truyền thông", icon: "Globe", color: "#3b82f6", order: 14 },
  { slug: "technology", name: "Technology", nameVi: "Công nghệ", type: "COMMON", description: "Công nghệ dành cho người không chuyên IT", icon: "Smartphone", color: "#06b6d4", order: 15 },
  { slug: "advanced", name: "Advanced Words", nameVi: "Từ nâng cao", type: "COMMON", description: "Từ vựng học thuật và nâng cao (B2-C2)", icon: "Sparkles", color: "#64748b", order: 16 },
];

/** Danh mục từ chuyên ngành IT */
export const IT_CATEGORIES: CategorySeed[] = [
  { slug: "it-basics", name: "IT Essentials", nameVi: "IT căn bản", type: "IT", description: "Thuật ngữ IT nền tảng", icon: "Cpu", color: "#0ea5e9", order: 1 },
  { slug: "programming", name: "Programming", nameVi: "Lập trình", type: "IT", description: "Lập trình, cấu trúc dữ liệu, thuật toán", icon: "Code", color: "#6366f1", order: 2 },
  { slug: "webdev", name: "Web Development", nameVi: "Phát triển Web", type: "IT", description: "Frontend, backend, API, web", icon: "Globe", color: "#22c55e", order: 3 },
  { slug: "database", name: "Databases", nameVi: "Cơ sở dữ liệu", type: "IT", description: "SQL, NoSQL, thiết kế dữ liệu", icon: "Database", color: "#f59e0b", order: 4 },
  { slug: "git", name: "Git & GitHub", nameVi: "Git & GitHub", type: "IT", description: "Quản lý phiên bản mã nguồn", icon: "GitBranch", color: "#f97316", order: 5 },
  { slug: "software-engineering", name: "Software Engineering", nameVi: "Kỹ thuật phần mềm", type: "IT", description: "Quy trình phát triển phần mềm", icon: "Layers", color: "#8b5cf6", order: 6 },
  { slug: "ai-ml", name: "AI & Machine Learning", nameVi: "AI & Machine Learning", type: "IT", description: "Trí tuệ nhân tạo, học máy", icon: "Brain", color: "#ec4899", order: 7 },
  { slug: "devops-cloud", name: "DevOps & Cloud", nameVi: "DevOps & Cloud", type: "IT", description: "Triển khai, hạ tầng, đám mây", icon: "Cloud", color: "#06b6d4", order: 8 },
  { slug: "cybersecurity", name: "Cybersecurity", nameVi: "An ninh mạng", type: "IT", description: "Bảo mật, an toàn thông tin", icon: "Shield", color: "#ef4444", order: 9 },
  { slug: "networking", name: "Networking", nameVi: "Mạng máy tính", type: "IT", description: "Mạng, giao thức, kết nối", icon: "Network", color: "#14b8a6", order: 10 },
  { slug: "data", name: "Data Science", nameVi: "Khoa học dữ liệu", type: "IT", description: "Phân tích dữ liệu, thống kê", icon: "BarChart3", color: "#a855f7", order: 11 },
];

export const ALL_CATEGORIES: CategorySeed[] = [...COMMON_CATEGORIES, ...IT_CATEGORIES];
