import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  purpose: z.string().min(1),
  dailyGoal: z.coerce.number().int().min(5).max(50),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { level, purpose, dailyGoal } = schema.parse(body);

    await prisma.user.update({
      where: { id: session.user.id },
      data: { level, onboardingCompleted: true },
    });

    await prisma.userSettings.upsert({
      where: { userId: session.user.id },
      update: { dailyGoal, learningPurpose: purpose },
      create: {
        userId: session.user.id,
        dailyGoal,
        learningPurpose: purpose,
      },
    });

    await prisma.learningStreak.upsert({
      where: { userId: session.user.id },
      update: {},
      create: { userId: session.user.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }
}
