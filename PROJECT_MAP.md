# EngLearn - English Learning Platform

## Project Overview

Modern English learning platform for Vietnamese users with 3000+ common words + 1000+ IT English terms.

**Stack:** Next.js 16 + Prisma + Neon PostgreSQL + Tailwind CSS + shadcn/ui

---

## 📁 Project Structure

```
learn_eng/
├── app/                          # Next.js App Router pages
│   ├── api/                      # API routes
│   │   ├── auth/                # Auth APIs (register, onboarding)
│   │   ├── flashcards/          # Flashcard APIs
│   │   ├── goals/               # User goals API
│   │   ├── learn/               # Learning APIs
│   │   ├── practice/            # Practice question generators
│   │   │   ├── quiz/            # Multiple choice questions
│   │   │   ├── fill/           # Fill-in-blank questions
│   │   │   ├── typing/         # Typing practice
│   │   │   ├── match/           # Matching pairs
│   │   │   ├── order/          # Sentence ordering
│   │   │   ├── listen/          # Listening exercises
│   │   │   └── stats/           # Practice statistics
│   │   ├── review/             # SRS review APIs
│   │   └── settings/           # User settings
│   ├── auth/                     # Auth pages (login, register)
│   ├── dashboard/               # User dashboard
│   ├── dictionary/              # Vocabulary dictionary
│   ├── flashcards/               # Flashcard learning
│   ├── it-english/              # IT vocabulary
│   ├── lessons/                 # Lesson browsing
│   ├── my-lessons/              # User-created lessons
│   ├── practice/                # Practice type selection
│   │   ├── quiz/               # Multiple choice page
│   │   ├── fill/               # Fill-in-blank page
│   │   ├── typing/             # Typing practice page
│   │   ├── match/              # Matching game page
│   │   ├── order/              # Sentence ordering page
│   │   └── listen/             # Listening exercise page
│   ├── progress/                # Learning statistics
│   ├── review/                  # SRS review session
│   ├── search/                  # Global search
│   ├── words/[slug]/            # Word detail page
│   └── page.tsx                 # Homepage
├── components/
│   ├── layout/
│   │   └── main-nav.tsx         # Main navigation (desktop + mobile)
│   └── ui/                      # shadcn/ui components
│       ├── button.tsx            # Enhanced with press effects
│       ├── card.tsx             # Enhanced with hover effects
│       └── ... (standard shadcn components)
├── data/                         # Seed data
│   ├── categories.ts            # Vocabulary categories (16 common + 11 IT)
│   ├── achievements.ts          # 18 achievement definitions
│   ├── words-common-1.ts       # A1 words (~345)
│   ├── words-common-2.ts       # A1-A2 words (~325)
│   ├── words-common-3.ts        # B1-B2 words (~254)
│   ├── words-it.ts              # IT vocabulary (~324)
│   ├── words-advanced.ts        # B2/C1/C2 advanced words
│   └── types.ts                # TypeScript types for seed data
├── lib/                          # Core utilities
│   ├── prisma.ts                # Prisma client (Neon adapter)
│   ├── providers.tsx           # Session, Theme, Toast providers
│   ├── speech.ts                # Browser TTS utilities
│   ├── srs.ts                  # SM-2 SRS algorithm
│   └── utils.ts                # cn() helper
├── prisma/
│   ├── schema.prisma            # Database schema
│   ├── seed.ts                  # Database seeder
│   └── migrations/             # Prisma migrations
├── actions/
│   └── auth-actions.ts         # Server actions for auth
└── types/                       # TypeScript declarations
```

---

## 🎯 Key Architecture Patterns

### Practice System
Each practice type has:
1. **API Route** (`/api/practice/{type}`) - Fetches questions from DB
2. **Page** (`/practice/{type}`) - Client component for the exercise

**Question Flow:**
```
User visits /practice/quiz
    → fetch('/api/practice/quiz')
    → API queries vocabulary from DB
    → Generates questions with wrong answers
    → Returns JSON
    → Page renders questions
```

### Vocabulary Data Flow
```
data/words-*.ts (WordTuple arrays)
    → prisma/seed.ts imports
    → Upserts to VocabularyWord table
    → Includes category, examples, synonyms
    → Seeds ExampleSentence records
```

### Server vs Client Components
- **Server:** Pages that fetch data (dashboard, lessons, dictionary)
- **Client:** Interactive components (practice exercises, flashcards)
- **Hybrid:** Pages with server data + client interactivity

---

## 🔧 Database Schema (Prisma)

### Core Models

| Model | Purpose |
|-------|---------|
| `User` | User accounts, XP, level |
| `VocabularyWord` | Word definitions (word, meaning, phonetic, level, etc.) |
| `VocabularyCategory` | Categories (basics, programming, webdev, etc.) |
| `ExampleSentence` | Example sentences for each word |
| `UserVocabulary` | User's learning state for each word (SRS data) |
| `ReviewLog` | Historical review records |
| `Lesson` | Learning path lessons |
| `LessonWord` | Words in each lesson |
| `VocabularyCollection` | User's custom collections |
| `ExerciseAttempt` | Practice session results |
| `DailyProgress` | Daily learning stats |
| `LearningStreak` | Streak tracking |
| `Achievement` / `UserAchievement` | Gamification |

### Key Enums

```prisma
enum EnglishLevel { A1, A2, B1, B2, C1, C2 }
enum WordStatus { NEW, LEARNING, REVIEW, MASTERED }
enum UserRole { USER, ADMIN }
enum CategoryType { COMMON, IT }
```

---

## 🎨 Design System

### CSS Utilities (globals.css)
```css
/* Button effects */
.btn-press { active:scale-[0.97] }
.btn-glow { hover:shadow with glow }
.card-hover { hover:translate-y + shadow }

/* Animations */
.animate-fade-in
.animate-fade-in-up
.animate-slide-in-right
.animate-pulse-soft

/* Staggered delays */
.stagger-1 through .stagger-6
```

### Color Variables
```css
--primary      /* Main brand color */
--primary-foreground
--secondary
--accent
--muted
--background
--foreground
--border
--destructive
```

---

## 🔌 API Reference

### Practice APIs

| Endpoint | Method | Purpose | Params |
|----------|--------|---------|--------|
| `/api/practice/quiz` | GET | Generate multiple choice questions | `?limit=10&level=B1` |
| `/api/practice/fill` | GET | Generate fill-in-blank questions | `?limit=10&level=A2` |
| `/api/practice/typing` | GET | Generate typing practice words | `?limit=10&level=B1` |
| `/api/practice/match` | GET | Generate matching pairs | `?limit=8&level=A2` |
| `/api/practice/order` | GET | Generate sentence ordering | `?limit=8&level=B1` |
| `/api/practice/listen` | GET | Generate listening questions | `?limit=10&level=B2` |
| `/api/practice/stats` | GET | Get user's practice stats | - |

### Other APIs

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/flashcards/words` | GET | Get flashcards queue |
| `/api/flashcards/answer` | POST | Submit flashcard answer |
| `/api/review/words` | GET | Get words due for review |
| `/api/review/answer` | POST | Submit review answer (SRS) |
| `/api/learn/words` | GET | Get words to learn |
| `/api/learn/mark` | POST | Mark word as learned |

---

## 📊 SRS Algorithm (SM-2 Variant)

Located in `lib/srs.ts`:
- Tracks: `easeFactor`, `interval`, `repetitions`, `nextReviewAt`
- Rating buttons: Again (0), Hard (1), Good (2), Easy (3)
- Interval calculation based on SM-2 formula

---

## 🚀 Deployment

### Local Development
```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

### Production (Vercel + Neon)
```bash
# Set environment variables
DATABASE_URL=neon_pooled_url
DIRECT_URL=neon_direct_url
AUTH_SECRET=random_string
NEXT_PUBLIC_APP_URL=https://yourapp.vercel.app

# Deploy
git push
# Vercel auto-deploys
```

### Database Seed
```bash
npx prisma db seed
```

---

## 🔧 Common Tasks

### Add New Vocabulary
1. Add tuples to `data/words-*.ts` (follow WordTuple format)
2. Run `npx prisma db seed`

### Add New Practice Type
1. Create API route: `app/api/practice/{type}/route.ts`
2. Create page: `app/practice/{type}/page.tsx`
3. Add route mapping in practice page

### Add New Page
1. Create folder in `app/`
2. Add `page.tsx` (server or client component)
3. Add metadata export for SEO
4. Add navigation link in `components/layout/main-nav.tsx`

---

## ⚠️ Important Notes

1. **Neon Connection:** Uses Prisma adapter for serverless
2. **TTS:** Browser-only (uses `window.speechSynthesis`)
3. **SRS:** Server validates all review submissions
4. **Auth:** NextAuth v5 with email + Google OAuth
5. **Admin:** Check `session.user.role === "ADMIN"`

---

## 📝 File Naming Conventions

- Pages: `page.tsx`
- Layouts: `layout.tsx`
- API Routes: `route.ts`
- Server Actions: `actions.ts`
- Components: PascalCase `.tsx`
- Utilities: camelCase `.ts`
- Data files: kebab-case `.ts`
