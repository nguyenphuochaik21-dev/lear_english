import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  dailyGoal: z.number().int().min(5).max(50),
  targetWords: z.number().int().positive().optional(),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { level, dailyGoal } = schema.parse(body);

    await prisma.user.update({
      where: { id: session.user.id },
      data: { level },
    });

    await prisma.userSettings.upsert({
      where: { userId: session.user.id },
      update: { dailyGoal },
      create: {
        userId: session.user.id,
        dailyGoal,
        theme: "system",
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }
}
