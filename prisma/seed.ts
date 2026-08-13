import "dotenv/config";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../lib/generated/prisma/client";
import bcrypt from "bcryptjs";

// Use direct URL for seed
const directUrl = process.env.DIRECT_URL!;
const adapter = new PrismaNeon({ connectionString: directUrl });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting seed...\n");

  // ============================================================
  // 1. SEED CATEGORIES
  // ============================================================
  console.log("📂 Seeding categories...");

  const { COMMON_CATEGORIES, IT_CATEGORIES } = await import("../data/categories");

  for (const cat of COMMON_CATEGORIES) {
    await prisma.vocabularyCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        slug: cat.slug,
        name: cat.name,
        nameVi: cat.nameVi,
        description: cat.description,
        type: "COMMON",
        icon: cat.icon,
        color: cat.color,
        order: cat.order,
      },
    });
  }

  for (const cat of IT_CATEGORIES) {
    await prisma.vocabularyCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        slug: cat.slug,
        name: cat.name,
        nameVi: cat.nameVi,
        description: cat.description,
        type: "IT",
        icon: cat.icon,
        color: cat.color,
        order: cat.order,
      },
    });
  }
  console.log(`✅ ${COMMON_CATEGORIES.length + IT_CATEGORIES.length} categories created`);

  // ============================================================
  // 2. SEED ACHIEVEMENTS
  // ============================================================
  console.log("\n🏆 Seeding achievements...");

  const { ACHIEVEMENTS } = await import("../data/achievements");

  for (const ach of ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { slug: ach.slug },
      update: {},
      create: {
        slug: ach.slug,
        name: ach.name,
        nameVi: ach.nameVi,
        description: ach.description,
        icon: ach.icon,
        conditionType: ach.conditionType,
        conditionValue: ach.conditionValue,
        order: ach.order,
      },
    });
  }
  console.log(`✅ ${ACHIEVEMENTS.length} achievements created`);

  // ============================================================
  // 3. SEED VOCABULARY WORDS
  // ============================================================
  console.log("\n📚 Seeding vocabulary words...");

  const vocabularyModules = [
    () => import("../data/words-common-1").then((m) => m.WORDS_COMMON_1),
    () => import("../data/words-common-2").then((m) => m.WORDS_COMMON_2).catch(() => []),
    () => import("../data/words-common-3").then((m) => m.WORDS_COMMON_3).catch(() => []),
    () => import("../data/words-common-4").then((m) => m.WORDS_COMMON_4).catch(() => []),
    () => import("../data/words-common-5").then((m) => m.WORDS_COMMON_5).catch(() => []),
    () => import("../data/words-it").then((m) => m.WORDS_IT).catch(() => []),
    () => import("../data/words-advanced").then((m) => m.WORDS_ADVANCED).catch(() => []),
  ];

  let totalWords = 0;

  for (const modFn of vocabularyModules) {
    try {
      const words = await modFn();
      if (!words || words.length === 0) continue;

      for (const wordData of words) {
        const [
          word,
          meaningVi,
          partOfSpeech,
          phonetic,
          level,
          categorySlug,
          example,
          exampleVi,
          synonyms,
          antonyms,
        ] = wordData;

        // Upsert word
        const dbWord = await prisma.vocabularyWord.upsert({
          where: { slug: word.toLowerCase().replace(/[^a-z0-9-]/g, "-") },
          update: { meaningVi, partOfSpeech, phonetic, level, synonyms, antonyms },
          create: {
            slug: word.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
            word,
            meaningVi,
            partOfSpeech,
            phonetic: phonetic || "",
            level: level as "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
            frequencyRank: totalWords + 1,
            synonyms: synonyms || null,
            antonyms: antonyms || null,
            category: {
              connect: { slug: categorySlug },
            },
          },
        });

        // Upsert example sentence
        if (example) {
          await prisma.exampleSentence.upsert({
            where: {
              id: `${dbWord.id}-1`,
            },
            update: {
              sentence: example,
              translation: exampleVi || "",
            },
            create: {
              id: `${dbWord.id}-1`,
              wordId: dbWord.id,
              sentence: example,
              translation: exampleVi || "",
              order: 0,
            },
          });
        }

        totalWords++;
      }
      console.log(`  Added ${words.length} words from module`);
    } catch (e) {
      // Module not yet created, skip
    }
  }

  console.log(`✅ Total words seeded: ${totalWords}`);

  // ============================================================
  // 4. SEED SYSTEM LESSONS
  // ============================================================
  console.log("\n📖 Seeding system lessons...");

  const categoryMap = await prisma.vocabularyCategory.findMany({ select: { slug: true, id: true } });
  const categoryBySlug = Object.fromEntries(categoryMap.map((c) => [c.slug, c.id]));

  const systemLessons = [
    {
      slug: "a1-basics-1",
      title: "A1 - Numbers & Basic Words",
      titleVi: "A1 - Số đếm & Từ cơ bản",
      description: "Học các số đếm và những từ vựng đầu tiên",
      categorySlug: "basics",
      level: "A1",
      difficulty: "BEGINNER" as const,
      order: 1,
    },
    {
      slug: "a1-colors-shapes",
      title: "A1 - Colors & Shapes",
      titleVi: "A1 - Màu sắc & Hình dạng",
      description: "Các màu sắc và hình dạng cơ bản",
      categorySlug: "basics",
      level: "A1",
      difficulty: "BEGINNER" as const,
      order: 2,
    },
    {
      slug: "a1-daily-activities",
      title: "A1 - Daily Activities",
      titleVi: "A1 - Hoạt động hàng ngày",
      description: "Các hoạt động thường ngày",
      categorySlug: "daily-life",
      level: "A1",
      difficulty: "BEGINNER" as const,
      order: 3,
    },
    {
      slug: "a1-family",
      title: "A1 - Family",
      titleVi: "A1 - Gia đình",
      description: "Từ vựng về gia đình",
      categorySlug: "people",
      level: "A1",
      difficulty: "BEGINNER" as const,
      order: 4,
    },
    {
      slug: "a2-food-drink",
      title: "A2 - Food & Drink",
      titleVi: "A2 - Đồ ăn & Thức uống",
      description: "Từ vựng về thức ăn và đồ uống",
      categorySlug: "food",
      level: "A2",
      difficulty: "ELEMENTARY" as const,
      order: 5,
    },
    {
      slug: "a2-travel-transport",
      title: "A2 - Travel & Transport",
      titleVi: "A2 - Du lịch & Giao thông",
      description: "Từ vựng về du lịch và phương tiện",
      categorySlug: "travel",
      level: "A2",
      difficulty: "ELEMENTARY" as const,
      order: 6,
    },
    {
      slug: "b1-work-office",
      title: "B1 - Work & Office",
      titleVi: "B1 - Công việc & Văn phòng",
      description: "Từ vựng về công việc và văn phòng",
      categorySlug: "work",
      level: "B1",
      difficulty: "INTERMEDIATE" as const,
      order: 7,
    },
    {
      slug: "it-programming-basics",
      title: "IT - Programming Basics",
      titleVi: "IT - Lập trình căn bản",
      description: "Từ vựng lập trình cơ bản",
      categorySlug: "programming",
      level: "B1",
      difficulty: "INTERMEDIATE" as const,
      order: 8,
      isIT: true,
    },
    {
      slug: "it-web-development",
      title: "IT - Web Development",
      titleVi: "IT - Phát triển Web",
      description: "Thuật ngữ phát triển web",
      categorySlug: "webdev",
      level: "B1",
      difficulty: "INTERMEDIATE" as const,
      order: 9,
      isIT: true,
    },
    {
      slug: "it-database-basics",
      title: "IT - Databases",
      titleVi: "IT - Cơ sở dữ liệu",
      description: "Thuật ngữ cơ sở dữ liệu",
      categorySlug: "database",
      level: "B2",
      difficulty: "ADVANCED" as const,
      order: 10,
      isIT: true,
    },
  ];

  for (const lesson of systemLessons) {
    await prisma.lesson.upsert({
      where: { slug: lesson.slug },
      update: {},
      create: {
        slug: lesson.slug,
        title: lesson.title,
        titleVi: lesson.titleVi,
        description: lesson.description,
        categoryId: categoryBySlug[lesson.categorySlug] || null,
        level: lesson.level as "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
        difficulty: lesson.difficulty,
        isIT: lesson.isIT ?? false,
        isPublic: true,
        isSystem: true,
        order: lesson.order,
      },
    });
  }
  console.log(`✅ ${systemLessons.length} system lessons created`);

  // ============================================================
  // 5. SEED ADMIN USER
  // ============================================================
  console.log("\n👤 Seeding admin user...");

  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin123456";

  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Admin",
      password: hashedPassword,
      role: "ADMIN",
      level: "C2",
      onboardingCompleted: true,
      xp: 9999,
    },
  });
  console.log(`✅ Admin user created: ${adminEmail}`);

  // ============================================================
  // 6. SEED DEMO USER
  // ============================================================
  console.log("\n👤 Seeding demo user...");

  const demoPassword = await bcrypt.hash("demo1234", 12);
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@englearn.com" },
    update: {},
    create: {
      email: "demo@englearn.com",
      name: "Demo User",
      password: demoPassword,
      role: "USER",
      level: "A2",
      onboardingCompleted: true,
      settings: {
        create: {
          dailyGoal: 10,
          theme: "system",
          learningPurpose: "toàn diện",
        },
      },
    },
  });

  // Seed some learning progress for demo user
  await prisma.learningStreak.upsert({
    where: { userId: demoUser.id },
    update: {},
    create: {
      userId: demoUser.id,
      currentStreak: 3,
      longestStreak: 7,
      lastStudyDate: new Date(),
    },
  });

  console.log(`✅ Demo user created: demo@englearn.com / demo1234`);

  console.log("\n🎉 Seed completed successfully!\n");
  console.log("📋 Summary:");
  console.log(`   - ${COMMON_CATEGORIES.length + IT_CATEGORIES.length} categories`);
  console.log(`   - ${ACHIEVEMENTS.length} achievements`);
  console.log(`   - ${totalWords} vocabulary words`);
  console.log(`   - ${systemLessons.length} system lessons`);
  console.log(`   - Admin: ${adminEmail} / ${adminPassword}`);
  console.log(`   - Demo: demo@englearn.com / demo1234`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
