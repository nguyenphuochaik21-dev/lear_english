import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  name: z.string().optional(),
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]).optional(),
  dailyGoal: z.number().int().min(5).max(50).optional(),
  purpose: z.string().optional(),
  theme: z.string().optional(),
  reminderEnabled: z.boolean().optional(),
  reminderTime: z.string().optional(),
});

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const data = schema.parse(body);

    if (data.name !== undefined) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { name: data.name },
      });
    }

    if (data.level) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { level: data.level },
      });
    }

    await prisma.userSettings.upsert({
      where: { userId: session.user.id },
      update: {
        dailyGoal: data.dailyGoal,
        learningPurpose: data.purpose,
        theme: data.theme,
        reminderEnabled: data.reminderEnabled,
        reminderTime: data.reminderTime,
      },
      create: {
        userId: session.user.id,
        dailyGoal: data.dailyGoal ?? 10,
        theme: data.theme ?? "system",
        learningPurpose: data.purpose,
        reminderEnabled: data.reminderEnabled ?? false,
        reminderTime: data.reminderTime ?? "20:00",
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }
}
