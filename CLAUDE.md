# CLAUDE CODE MASTER PROMPT

# Build a Production-Ready English Learning Platform for General English + IT English

You are a senior full-stack engineer, software architect, UI/UX designer, database engineer, DevOps engineer and English-learning product designer.

Your task is to **BUILD THE ENTIRE WEBSITE**, not just provide instructions, examples, prototypes, mockups, or partial code.

The final application must be a real, production-ready English learning platform that can be:

1. Run locally
2. Build successfully
3. Push directly to GitHub
4. Deploy directly to Vercel
5. Work correctly on desktop, tablet and mobile
6. Be used by real users

Do not stop after creating a plan.

Do not only explain what should be done.

**Actually create all required files, folders, database schema, components, pages, APIs, seed data, configuration and documentation.**

---

# 1. PRODUCT OBJECTIVE

Build a modern English-learning web application focused on:

* 3000 common English words
* IT / Computer Science specialized English
* Vocabulary learning
* Flashcards
* Spaced Repetition System (SRS)
* Example sentences
* Pronunciation
* Listening practice
* Multiple-choice exercises
* Typing exercises
* Word review
* Learning statistics
* Personalized learning paths
* User-created lessons
* User-created vocabulary collections
* Daily learning goals
* Progress tracking
* Streak system
* Search
* Categories
* Difficulty levels
* User accounts
* Admin management

The website language/interface should primarily be:

**Vietnamese**

English learning content should remain in:

**English + Vietnamese explanation/translation**

---

# 2. TECHNOLOGY STACK

Use a modern production-ready stack.

## Frontend

* Next.js 15+
* App Router
* TypeScript
* React
* Tailwind CSS
* shadcn/ui
* Lucide Icons
* Responsive design
* Mobile-first architecture

## Backend

Use Next.js server-side architecture:

* Server Components where appropriate
* Server Actions where appropriate
* Route Handlers for APIs
* Secure server-side validation

## Database

Use:

* PostgreSQL
* Prisma ORM

The application MUST be compatible with:

**Neon PostgreSQL**

Do NOT require a local PostgreSQL server for production deployment.

## Authentication

Use:

* Auth.js / NextAuth

Support:

* Email/password authentication
* Google OAuth

Architecture must allow adding Facebook OAuth later without rewriting the application.

## Validation

Use:

* Zod

## Forms

Use:

* React Hook Form

## Charts

Use a modern React-compatible chart library such as:

* Recharts

## Icons

Use:

* Lucide React

## Deployment

The project must be optimized for:

**Vercel**

---

# 3. IMPORTANT DEPLOYMENT REQUIREMENT

This is extremely important.

The final project must be designed so that after:

```bash
npm install
npm run build
```

the application builds successfully.

It must be possible to:

```bash
git add .
git commit -m "Initial English Learning Platform"
git push
```

and deploy the repository to Vercel.

Do NOT depend on:

* local PostgreSQL
* localhost APIs
* hardcoded secrets
* hardcoded database credentials
* local files for persistent production data
* SQLite for production
* unsupported server processes
* Docker-only infrastructure
* manually running a backend server
* manually modifying source code after deployment

All production configuration must use environment variables.

---

# 4. ENVIRONMENT VARIABLES

Create:

```text
.env.example
```

Never commit real secrets.

The application must use environment variables such as:

```env
DATABASE_URL=

AUTH_SECRET=

AUTH_URL=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

NEXT_PUBLIC_APP_URL=
```

If additional environment variables are required, add them to `.env.example`.

Never hardcode secrets.

Never assume localhost in production.

The application must automatically work correctly when deployed to Vercel.

---

# 5. APPLICATION STRUCTURE

Create a professional structure similar to:

```text
app/
components/
lib/
actions/
hooks/
types/
prisma/
public/
data/
scripts/
config/
```

Organize the code logically.

Do not create a giant single file.

Separate:

* UI
* business logic
* database logic
* authentication
* validation
* utilities
* learning algorithms
* API/server actions

---

# 6. MAIN USER EXPERIENCE

The homepage should immediately communicate:

## "Học tiếng Anh thông minh cho người Việt"

Subtitle:

"3000 từ thông dụng + Tiếng Anh chuyên ngành IT"

The UI should look like a professional EdTech platform.

Do not make it look like a basic CRUD application.

Use:

* clean cards
* modern typography
* beautiful spacing
* subtle animations
* progress indicators
* learning streak
* vocabulary statistics
* attractive dashboard

---

# 7. MAIN NAVIGATION

Desktop navigation:

* Trang chủ
* Học từ vựng
* Flashcards
* Ôn tập
* Bài học
* Tiếng Anh IT
* Luyện tập
* Tiến độ
* Từ điển
* Bài học của tôi

User menu:

* Hồ sơ
* Cài đặt
* Mục tiêu học tập
* Đăng xuất

Admin:

* Dashboard
* Quản lý người dùng
* Quản lý từ vựng
* Quản lý bài học
* Quản lý danh mục
* Quản lý nội dung
* Thống kê

Mobile navigation:

Create a mobile-friendly bottom navigation:

* Trang chủ
* Học
* Ôn tập
* Tiến độ
* Cá nhân

---

# 8. AUTHENTICATION

Implement real authentication.

Features:

### Register

Fields:

* Họ tên
* Email
* Password
* Confirm password

Validation:

* valid email
* password minimum 8 characters
* password confirmation
* duplicate email prevention

### Login

* Email
* Password
* Google login

### Forgot password

Implement a production-ready architecture.

Do not create fake password reset functionality.

### Protected routes

Examples:

```text
/dashboard
/learn
/review
/flashcards
/progress
/my-lessons
/settings
```

Admin routes:

```text
/admin
/admin/users
/admin/words
/admin/lessons
/admin/categories
/admin/analytics
```

Unauthorized users must not access admin pages.

---

# 9. USER PROFILE

Create a complete profile system.

Fields:

* Name
* Email
* Avatar
* English level
* Daily learning goal
* Learning streak
* Total learned words
* Total review sessions
* Total study time

English levels:

```text
A1
A2
B1
B2
C1
C2
```

---

# 10. ONBOARDING

When a new user registers, show onboarding.

Ask:

1. Current English level
2. Learning purpose
3. Daily target
4. Main learning interest

Learning purposes:

* Giao tiếp
* Công việc
* IT
* Phỏng vấn
* Đọc tài liệu
* Học toàn diện

Daily goals:

* 5 từ/ngày
* 10 từ/ngày
* 20 từ/ngày
* 30 từ/ngày
* 50 từ/ngày

Create a personalized learning plan from these settings.

---

# 11. 3000 COMMON ENGLISH WORDS

The application must contain a real vocabulary dataset.

Target:

**3000 common English words**

Each word should have:

```text
word
meaning_vi
part_of_speech
pronunciation
phonetic
level
frequency_rank
example_sentence
example_translation
synonyms
antonyms
category
```

Example:

```text
achieve

Nghĩa:
đạt được

Part of speech:
verb

Pronunciation:
/əˈtʃiːv/

Example:
She worked hard to achieve her goal.

Vietnamese:
Cô ấy đã làm việc chăm chỉ để đạt được mục tiêu.
```

Do NOT generate only 20 demo words.

The database/seed system must support the complete 3000-word dataset.

If the exact 3000-word source is not bundled, create a robust import/seed architecture and include the dataset in a maintainable format.

Do not use copyrighted dictionary content copied from proprietary sources.

---

# 12. IT ENGLISH VOCABULARY

Create a dedicated IT English curriculum.

Include categories:

### Programming

* variable
* function
* loop
* condition
* array
* object
* class
* method
* parameter
* argument
* return
* syntax
* compiler
* interpreter

### Web Development

* frontend
* backend
* API
* endpoint
* request
* response
* server
* client
* database
* authentication
* authorization
* session
* cookie
* deployment

### Software Engineering

* repository
* branch
* commit
* merge
* pull request
* issue
* bug
* debugging
* testing
* refactoring
* architecture
* framework
* library
* dependency

### AI / Machine Learning

* dataset
* feature
* label
* model
* training
* validation
* inference
* prediction
* classification
* regression
* neural network
* transformer
* embedding
* vector
* fine-tuning
* prompt

### DevOps / Cloud

* container
* Docker
* Kubernetes
* CI/CD
* pipeline
* deployment
* monitoring
* logging
* cloud
* serverless
* infrastructure

### Cybersecurity

* vulnerability
* authentication
* encryption
* firewall
* malware
* phishing
* exploit
* security
* threat
* attack

Create a scalable taxonomy so more IT categories can be added later.

Target at least:

**1000+ IT-specific terms**

---

# 13. WORD DETAIL PAGE

Create:

```text
/words/[slug]
```

Display:

* English word
* phonetic
* pronunciation button
* Vietnamese meaning
* part of speech
* CEFR level
* category
* example sentences
* Vietnamese translations
* synonyms
* antonyms
* related words
* learning status
* mastery percentage

Actions:

* Học từ này
* Thêm vào danh sách
* Đánh dấu yêu thích
* Nghe phát âm
* Ôn tập

---

# 14. TEXT-TO-SPEECH

Implement browser Text-to-Speech using:

```javascript
window.speechSynthesis
```

Features:

* English pronunciation
* Play example sentence
* Slow pronunciation
* Normal pronunciation

Do not require a paid external API just to pronounce vocabulary.

---

# 15. FLASHCARD SYSTEM

Create a beautiful flashcard experience.

Card front:

```text
ACHIEVE

/əˈtʃiːv/
```

Click/tap to flip.

Card back:

```text
đạt được

She worked hard to achieve her goal.

Cô ấy đã làm việc chăm chỉ để đạt được mục tiêu.
```

Controls:

* Again
* Hard
* Good
* Easy

Keyboard shortcuts:

```text
Space = Flip
1 = Again
2 = Hard
3 = Good
4 = Easy
```

Mobile gestures should work naturally.

---

# 16. SPACED REPETITION SYSTEM

Build a real SRS system.

Each user's vocabulary item must track:

```text
new
learning
review
mastered
```

Store:

```text
easeFactor
interval
repetitions
nextReviewAt
lastReviewedAt
correctCount
incorrectCount
```

Implement a proven SM-2-inspired scheduling algorithm.

Example:

### Again

Reset/reduce interval.

### Hard

Small interval increase.

### Good

Normal interval increase.

### Easy

Large interval increase.

The review system must prioritize:

1. overdue words
2. words due today
3. difficult words
4. new words

Do not randomly choose review words.

---

# 17. REVIEW PAGE

Create:

```text
/review
```

Show:

```text
Ôn tập hôm nay

12 từ cần ôn
5 từ mới
8 từ đang học
24 từ đã thuộc
```

Start Review button.

During review:

Show one word at a time.

After answering:

```text
Bạn nhớ từ này ở mức nào?

Again
Hard
Good
Easy
```

After completing:

Show:

* score
* correct answers
* incorrect answers
* words mastered
* next review date

---

# 18. DAILY LEARNING PLAN

Automatically generate daily lessons.

Example:

```text
Hôm nay

10 từ mới
15 từ cần ôn
5 câu luyện tập
10 phút listening
```

Create a progress ring.

Example:

```text
7 / 10 từ mới
12 / 15 từ ôn tập
```

---

# 19. LEARNING PATH

Create structured courses.

Example:

```text
English Foundation

Level A1
├── Lesson 1: Basic Verbs
├── Lesson 2: Daily Activities
├── Lesson 3: People
├── Lesson 4: Food
└── ...

Level A2
...

Level B1
...

IT English
├── Programming Basics
├── Web Development
├── Database
├── Git & GitHub
├── Software Engineering
├── AI & Machine Learning
├── Cloud
└── Cybersecurity
```

Each lesson should have:

* vocabulary
* flashcards
* examples
* exercises
* review
* completion status

---

# 20. USER-CREATED LESSONS

This is a major feature.

Users must be able to create their own lessons.

Page:

```text
/my-lessons
```

Button:

```text
+ Tạo bài học
```

Create lesson:

```text
Title
Description
Category
Difficulty
Words
```

Users can:

* add existing vocabulary
* create custom words
* add translations
* add example sentences
* reorder words
* remove words
* save lesson
* edit lesson
* duplicate lesson
* delete lesson
* start learning
* start flashcards
* review lesson

---

# 21. PERSONAL VOCABULARY COLLECTIONS

Users can create collections.

Examples:

```text
My Programming Words
Interview English
Words I Don't Remember
React Vocabulary
AI Vocabulary
```

Features:

* create
* rename
* delete
* add words
* remove words
* study collection
* flashcards
* review

---

# 22. EXERCISE SYSTEM

Create multiple exercise types.

## Multiple Choice

Question:

```text
What does "deploy" mean?
```

Answers:

```text
A. Triển khai
B. Xóa
C. Biên dịch
D. Đăng nhập
```

## Fill in the blank

```text
We need to ______ the application to production.
```

## Typing

Show Vietnamese meaning.

User must type English word.

## Matching

Match:

```text
English ↔ Vietnamese
```

## Sentence ordering

Rearrange words to form a sentence.

## Listening

Play pronunciation.

User chooses correct word.

---

# 23. SENTENCE LEARNING

Create a dedicated sentence-learning system.

Each vocabulary word should have example sentences.

Users can:

* listen
* translate
* hide translation
* fill blank
* choose correct word
* repeat sentence

Example:

```text
The developer deployed the application to production.
```

Vietnamese:

```text
Lập trình viên đã triển khai ứng dụng lên môi trường production.
```

---

# 24. SEARCH

Create global search.

Users can search:

```text
English word
Vietnamese meaning
IT term
category
lesson
```

Example:

```text
search: database
```

Return:

* vocabulary
* lessons
* IT terms
* user's collections

Use debouncing and efficient database queries.

---

# 25. DICTIONARY

Create:

```text
/dictionary
```

Features:

* search
* filters
* level
* category
* part of speech
* learned/unlearned
* favorites

Pagination or infinite loading.

---

# 26. PROGRESS DASHBOARD

Create:

```text
/progress
```

Show:

### Vocabulary

```text
Total words
Learned
Learning
Mastered
```

### Learning streak

Example:

```text
🔥 15 ngày liên tiếp
```

### Weekly chart

Display:

* study minutes
* words learned
* reviews completed

### Accuracy

```text
Correct: 87%
Incorrect: 13%
```

### Mastery

Show mastery by category.

---

# 27. GAMIFICATION

Implement:

* XP
* levels
* streak
* daily goals
* achievements

Examples:

```text
🔥 7 Day Streak
📚 100 Words Learned
🎯 500 Reviews
💻 IT Beginner
🏆 Vocabulary Master
```

Do not overcomplicate the UI.

Gamification should encourage learning, not distract from it.

---

# 28. NOTIFICATION / REMINDER SYSTEM

Create reminder preferences.

Users can configure:

```text
Daily reminder
Reminder time
Daily target
```

Use browser-friendly architecture.

Do not require an external paid notification service.

---

# 29. ADMIN DASHBOARD

Create a complete admin panel.

Admin can:

### Vocabulary

* create
* edit
* delete
* search
* filter
* import
* export

### Categories

* create
* edit
* delete

### Lessons

* create
* edit
* delete
* publish/unpublish

### Users

* view
* search
* change role
* deactivate

### Analytics

Display:

* total users
* active users
* vocabulary count
* lessons completed
* reviews today
* average accuracy

---

# 30. IMPORT / EXPORT VOCABULARY

Admin should be able to import CSV.

CSV structure:

```text
word,meaning_vi,part_of_speech,phonetic,level,category,example_sentence,example_translation
```

Implement validation before importing.

Show:

* valid rows
* invalid rows
* duplicate rows
* import result

Also support exporting vocabulary to CSV.

---

# 31. DATABASE DESIGN

Create a proper Prisma schema.

At minimum include models similar to:

```text
User
Account
Session
VerificationToken

VocabularyWord
VocabularyCategory
ExampleSentence

UserVocabulary
ReviewLog

Lesson
LessonWord
UserLesson

VocabularyCollection
CollectionWord

Exercise
ExerciseQuestion
ExerciseAttempt

DailyProgress
LearningStreak
Achievement
UserAchievement

UserSettings
```

Add indexes for:

* email
* word
* slug
* category
* level
* nextReviewAt
* userId
* createdAt

Use proper relationships and cascading rules.

---

# 32. DATA INTEGRITY

Use:

* foreign keys
* unique constraints
* indexes
* transactions where necessary
* server-side validation
* authorization checks

Never trust client input.

---

# 33. SECURITY

Implement:

* password hashing
* secure sessions
* CSRF-safe authentication architecture
* server-side authorization
* input validation
* rate limiting where appropriate
* secure cookies
* no secret exposure
* admin permission checks
* protection against unauthorized database access

Never expose:

```text
DATABASE_URL
AUTH_SECRET
GOOGLE_CLIENT_SECRET
```

to the client.

---

# 34. MOBILE-FIRST DESIGN

This is mandatory.

The application must work beautifully on:

```text
320px
375px
390px
414px
768px
1024px
1280px+
```

On mobile:

* cards must fit the screen
* flashcards must be touch friendly
* buttons must be large enough
* no horizontal overflow
* navigation becomes bottom navigation
* tables become responsive cards
* admin pages must remain usable

Test responsive layouts carefully.

---

# 35. UI/UX DESIGN

Design direction:

Modern EdTech + SaaS.

Use:

* rounded cards
* clean shadows
* subtle gradients
* excellent spacing
* clear hierarchy
* accessible contrast
* smooth transitions
* loading skeletons
* empty states
* error states
* success notifications

Avoid:

* excessive animations
* huge text
* clutter
* unnecessary gradients
* old-fashioned Bootstrap appearance

Use Vietnamese UI labels consistently.

---

# 36. DARK MODE

Implement:

* Light mode
* Dark mode
* System preference

Persist user preference.

---

# 37. ACCESSIBILITY

Implement:

* semantic HTML
* keyboard navigation
* focus states
* accessible buttons
* aria labels
* sufficient color contrast
* screen-reader friendly forms

---

# 38. SEO

Implement:

* metadata
* title
* description
* Open Graph
* sitemap
* robots.txt
* canonical URLs where appropriate

Create SEO-friendly public pages.

---

# 39. PERFORMANCE

Optimize:

* Server Components
* dynamic imports when useful
* image optimization
* database queries
* pagination
* caching where appropriate
* avoid unnecessary client components

Do not load the entire 4000+ vocabulary dataset into the browser.

Use server-side pagination/search.

---

# 40. ERROR HANDLING

Create:

```text
loading.tsx
error.tsx
not-found.tsx
```

where appropriate.

Show friendly Vietnamese error messages.

Do not expose stack traces to users.

---

# 41. EMPTY STATES

Every list page should have a useful empty state.

Example:

```text
Bạn chưa có bài học nào.

Hãy tạo bài học đầu tiên của bạn.
```

Button:

```text
+ Tạo bài học
```

---

# 42. TOAST NOTIFICATIONS

Use toast notifications for:

* saved successfully
* deleted successfully
* added to collection
* vocabulary completed
* lesson completed
* settings updated

---

# 43. LOADING STATES

Use skeleton loading.

Avoid blank screens.

---

# 44. SEED DATA

Create a robust Prisma seed system.

Example:

```bash
npx prisma db seed
```

Seed:

* admin user
* sample user
* vocabulary categories
* 3000 common words
* IT vocabulary
* example sentences
* learning paths
* lessons
* achievements

Do not create fake analytics.

Analytics should come from real user activity.

---

# 45. ADMIN ACCOUNT

Do not hardcode a password into source code.

Use environment variables for initial admin setup.

Example:

```env
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

Hash the password before storing it.

---

# 46. DATABASE MIGRATIONS

Provide:

```bash
npx prisma migrate deploy
npx prisma generate
```

Make sure deployment works with Neon PostgreSQL.

Configure the project so Prisma Client is generated during installation/build where necessary.

---

# 47. PACKAGE.JSON

Create proper scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "prisma generate && next build",
    "start": "next start",
    "lint": "eslint .",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:deploy": "prisma migrate deploy",
    "db:seed": "tsx prisma/seed.ts"
  }
}
```

Adjust versions and scripts if necessary for Next.js 15 compatibility.

Do not use deprecated ESLint configuration/options.

The final project must avoid the Next.js 15 ESLint issue involving removed options such as:

```text
useEslintrc
extensions
```

---

# 48. TYPESCRIPT

Use strict TypeScript.

Avoid:

```text
any
```

unless absolutely necessary.

Do not ignore TypeScript errors.

The project must pass:

```bash
npx tsc --noEmit
```

---

# 49. QUALITY CONTROL

After implementation, run:

```bash
npm install
npx prisma generate
npx tsc --noEmit
npm run lint
npm run build
```

Fix ALL errors.

Do not stop at the first error.

Continue debugging until the application builds successfully.

---

# 50. IMPORTANT: NO FAKE IMPLEMENTATIONS

Never use:

```text
TODO
FIXME
Coming soon
Lorem ipsum
mock API
fake database
fake authentication
fake payment
fake analytics
placeholder functionality
```

unless explicitly required for a UI-only empty state.

Every core feature must actually work.

---

# 51. REAL DATA VS PLACEHOLDER DATA

Vocabulary content must be real educational content.

Do not fill the database with:

```text
word1
word2
test
example
Lorem ipsum
```

Use meaningful English vocabulary.

Every vocabulary item should have useful Vietnamese meaning and example content.

---

# 52. README

Create a comprehensive:

```text
README.md
```

Include:

## Requirements

```text
Node.js 20+
PostgreSQL / Neon
Git
GitHub
Vercel
```

## Installation

```bash
npm install
```

## Environment setup

Explain every environment variable.

## Database

Explain:

```bash
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

## Local development

```bash
npm run dev
```

## Production build

```bash
npm run build
```

## GitHub deployment

Explain how to push the project.

## Vercel deployment

Explain:

1. Import GitHub repository
2. Select Next.js
3. Configure environment variables
4. Deploy

---

# 53. GITIGNORE

Create a proper `.gitignore`.

Never commit:

```text
.env
.env.local
node_modules
.next
```

---

# 54. VERCEL COMPATIBILITY

The application must not depend on:

```text
localhost
127.0.0.1
local PostgreSQL
local file persistence
long-running processes
```

Use Vercel-compatible architecture.

Use Neon PostgreSQL for persistent data.

---

# 55. FINAL PROJECT CHECK

Before considering the project complete, verify:

### Authentication

* register works
* login works
* Google login architecture works
* logout works
* protected routes work
* admin authorization works

### Vocabulary

* search works
* filtering works
* word detail works
* pronunciation works
* favorites work
* collections work

### Learning

* lessons work
* flashcards work
* exercises work
* sentence learning works
* progress updates correctly

### SRS

* review works
* difficulty buttons work
* next review date updates
* review logs are saved
* overdue cards are prioritized

### User Lessons

* create
* edit
* delete
* study
* flashcards
* review

### Dashboard

* progress
* streak
* XP
* daily goal
* statistics

### Admin

* users
* vocabulary
* lessons
* categories
* analytics
* CSV import/export

### Deployment

* build succeeds
* TypeScript succeeds
* ESLint succeeds
* Prisma works
* Vercel-compatible
* no hardcoded secrets

---

# 56. DEVELOPMENT WORKFLOW

Follow this workflow:

## STEP 1

Inspect the project directory.

If an existing project exists:

* understand the current architecture
* preserve useful existing code
* remove broken/deprecated code
* improve rather than blindly overwrite

## STEP 2

Create architecture.

## STEP 3

Create Prisma schema.

## STEP 4

Create migrations.

## STEP 5

Create seed system and vocabulary data.

## STEP 6

Implement authentication.

## STEP 7

Implement core vocabulary system.

## STEP 8

Implement SRS.

## STEP 9

Implement flashcards.

## STEP 10

Implement exercises.

## STEP 11

Implement learning paths.

## STEP 12

Implement custom lessons.

## STEP 13

Implement dashboard and progress.

## STEP 14

Implement admin dashboard.

## STEP 15

Implement responsive UI.

## STEP 16

Implement SEO/accessibility/performance.

## STEP 17

Run all tests/checks.

## STEP 18

Fix all errors.

## STEP 19

Run production build.

## STEP 20

Prepare GitHub/Vercel deployment.

---

# 57. IMPORTANT CLAUDE CODE BEHAVIOR

Do not ask me to manually create files that you can create yourself.

Do not stop and say:

"Here is what you should do next."

Instead:

**DO IT.**

Create and modify the files directly.

If you encounter an error:

1. Analyze it
2. Identify root cause
3. Fix it
4. Run the relevant command again
5. Continue until successful

Do not leave known errors unresolved.

If a library is incompatible with the selected Next.js version, replace it with a compatible solution.

Prioritize stability over unnecessary complexity.

---

# 58. FINAL RESPONSE FROM CLAUDE

When everything is complete, provide:

### 1. What was built

A concise summary.

### 2. Technology stack

List technologies.

### 3. Features

List implemented features.

### 4. Database

Explain Prisma + Neon.

### 5. Environment variables

List required variables.

### 6. Local setup

Commands:

```bash
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### 7. Production verification

Show the results of:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

### 8. GitHub

Provide exact commands:

```bash
git add .
git commit -m "Build English Learning Platform"
git push
```

### 9. Vercel

Explain exactly how to deploy.

---

# 59. FINAL RULE

The goal is NOT to create a demo.

The goal is to create:

**A real, scalable, production-ready Vietnamese English-learning platform with 3000 common English words + 1000+ IT English terms, flashcards, spaced repetition, personalized learning, custom lessons, exercises, progress tracking, authentication, admin management and mobile-first UX.**

Build it completely.

Do not leave unfinished features.

Do not use fake implementations.

Do not use hardcoded production secrets.

Do not require local PostgreSQL for production.

Do not stop until:

```bash
npm run build
```

completes successfully.

After that, ensure the repository is ready to push to GitHub and deploy to Vercel.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
