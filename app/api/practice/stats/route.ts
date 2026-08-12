import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ totalCompleted: 0, byType: {} });
  }

  try {
    const userId = session.user.id;

    // Get exercise attempts
    const attempts = await prisma.exerciseAttempt.findMany({
      where: { userId },
      select: {
        sessionType: true,
        score: true,
        total: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const byType: Record<string, number> = {};
    let totalCompleted = 0;

    for (const attempt of attempts) {
      const type = attempt.sessionType;
      byType[type] = (byType[type] ?? 0) + 1;
      if (attempt.total > 0) totalCompleted++;
    }

    return NextResponse.json({ totalCompleted, byType });
  } catch (error) {
    console.error("Stats API error:", error);
    return NextResponse.json({ totalCompleted: 0, byType: {} });
  }
}
