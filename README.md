# EngLearn - English Learning Platform

> Học tiếng Anh thông minh cho người Việt | 3000 từ thông dụng + 1000+ thuật ngữ IT

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748)
![License](https://img.shields.io/badge/license-MIT-green)

## 🎯 Tính năng chính

### Học từ vựng
- **3000+ từ tiếng Anh thông dụng** (A1-C2 CEFR levels)
- **1000+ thuật ngữ IT** chuyên ngành
- Flashcards với animation flip
- Text-to-Speech phát âm

### Hệ thống học tập
- **Spaced Repetition System (SRS)** - Thuật toán SM-2
- Review thông minh theo lịch
- 6 loại bài tập: Trắc nghiệm, Điền khuyết, Gõ từ, Ghép cặp, Sắp xếp câu, Nghe và chọn

### Theo dõi tiến độ
- Dashboard cá nhân hóa
- Streak & XP system
- Biểu đồ học tập hàng tuần
- Achievements & badges

### Quản lý
- Bài học tự tạo
- Bộ sưu tập từ vựng riêng
- Admin panel đầy đủ
- Import/Export CSV

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui |
| Backend | Next.js Server Actions, Route Handlers |
| Database | PostgreSQL (Neon), Prisma 7 |
| Auth | Auth.js v5 (NextAuth) |
| Icons | Lucide React |

## 📋 Yêu cầu

- **Node.js** 20+
- **PostgreSQL** database (hoặc [Neon](https://neon.tech) - serverless)
- **Git** & **GitHub** account
- **Vercel** account (để deploy)

## 🚀 Cài đặt

### 1. Clone repository

```bash
git clone <your-repo-url>
cd learn_eng
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Thiết lập Environment Variables

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Cập nhật các biến môi trường:

```env
# Database (Neon PostgreSQL)
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"

# Auth.js
AUTH_SECRET="your-secret-key-here-generate-with-openssl"
AUTH_URL="http://localhost:3000"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Tạo AUTH_SECRET:**
```bash
# Windows (PowerShell)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Linux/Mac
openssl rand -base64 32
```

### 4. Setup Database

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database (thay vì migrate cho đơn giản)
npx prisma db push

# Seed dữ liệu mẫu
npm run db:seed
```

### 5. Chạy ứng dụng

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trên trình duyệt.

## 🌐 Deploy lên Vercel

### Cách 1: Qua GitHub (Khuyến nghị)

**1. Push code lên GitHub:**

```bash
# Khởi tạo git (nếu chưa có)
git init
git add .
git commit -m "Initial English Learning Platform"

# Tạo repo trên GitHub, sau đó:
git remote add origin https://github.com/username/learn_eng.git
git branch -M main
git push -u origin main
```

**2. Deploy trên Vercel:**

1. Truy cập [vercel.com](https://vercel.com) và đăng nhập
2. Click **"New Project"**
3. Import GitHub repository của bạn
4. **Framework Preset:** Next.js (tự động nhận diện)
5. **Root Directory:** `.` (hoặc để mặc định)
6. **Build Command:** `npx prisma generate && npm run build`
7. **Environment Variables:** Thêm các biến từ `.env.example`:
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `AUTH_URL`
   - `GOOGLE_CLIENT_ID` (optional)
   - `GOOGLE_CLIENT_SECRET` (optional)
   - `NEXT_PUBLIC_APP_URL`
8. Click **"Deploy"**

**3. Sau khi deploy thành công:**

1. Truy cập project trên Vercel Dashboard
2. Vào **"Storage"** → **"Connect Database"** → Chọn **Neon**
3. Hoặc tạo Neon database riêng và cập nhật `DATABASE_URL`

### Cách 2: Qua Vercel CLI

```bash
# Cài đặt Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy production
vercel --prod
```

## 📁 Cấu trúc dự án

```
learn_eng/
├── app/                    # Next.js App Router
│   ├── admin/             # Admin panel
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # User dashboard
│   ├── dictionary/        # Dictionary page
│   ├── flashcards/       # Flashcard study
│   ├── learn/            # Learning session
│   ├── lessons/          # Lessons list
│   ├── practice/         # Practice exercises
│   │   ├── quiz/         # Multiple choice
│   │   ├── fill/         # Fill in the blank
│   │   ├── typing/       # Typing practice
│   │   ├── match/        # Match pairs
│   │   ├── order/        # Sentence ordering
│   │   └── listen/       # Listening practice
│   ├── progress/         # Progress tracking
│   ├── review/           # SRS review session
│   ├── search/          # Global search
│   ├── settings/        # User settings
│   └── it-english/      # IT vocabulary
├── components/           # React components
│   └── ui/              # shadcn/ui components
├── data/                # Vocabulary data files
├── lib/                 # Utilities & helpers
│   ├── prisma.ts        # Prisma client
│   ├── srs.ts           # SM-2 algorithm
│   ├── speech.ts        # Text-to-Speech
│   └── auth.ts          # Auth.js config
├── prisma/              # Database schema & seed
│   └── schema.prisma    # Database models
└── public/             # Static assets
```

## 🎨 Các trang chính

| Route | Mô tả |
|-------|-------|
| `/` | Trang chủ |
| `/dashboard` | Dashboard người dùng |
| `/dictionary` | Tra cứu từ điển |
| `/learn` | Học từ mới |
| `/review` | Ôn tập với SRS |
| `/flashcards` | Học với flashcards |
| `/lessons` | Danh sách bài học |
| `/practice` | Các bài luyện tập |
| `/it-english` | Từ vựng IT |
| `/progress` | Theo dõi tiến độ |
| `/settings` | Cài đặt người dùng |
| `/admin` | Admin panel |

## 🔧 Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
npm run db:seed      # Seed database
npm run db:push      # Push schema changes
npm run db:generate  # Generate Prisma client
```

## 📝 License

MIT License - sử dụng tự do cho mục đích cá nhân và thương mại.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com) - Component library
- [Lucide](https://lucide.dev) - Icons
- [Neon](https://neon.tech) - Serverless PostgreSQL
- [Vercel](https://vercel.com) - Deployment platform
