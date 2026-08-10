import "dotenv/config";
import { defineConfig, env } from "prisma/config";

/**
 * Cấu hình Prisma 7.
 * - CLI (migrate, seed) dùng DIRECT_URL (kết nối trực tiếp Neon)
 * - Runtime (app) dùng DATABASE_URL (kết nối qua pooler) - xem lib/prisma.ts
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DIRECT_URL"),
  },
});
