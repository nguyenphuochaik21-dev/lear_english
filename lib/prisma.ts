import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "./generated/prisma/client";

/**
 * Prisma Client dùng driver adapter Neon - tối ưu cho serverless (Vercel).
 * Runtime dùng DATABASE_URL (pooled), CLI dùng DIRECT_URL (xem prisma.config.ts).
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const connectionString =
    process.env.DATABASE_URL ??
    "postgresql://placeholder:placeholder@localhost:5432/placeholder?sslmode=disable";

  const adapter = new PrismaNeon({
    connectionString,
    // Cho phép kết nối an toàn qua pooler Neon với SSL mặc định
    ssl: true,
  });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
