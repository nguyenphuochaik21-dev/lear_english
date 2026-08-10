"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signIn } from "@/auth";
import { redirect } from "next/navigation";
import { z } from "zod";

export async function registerUser(formData: FormData) {
  const schema = z.object({
    name: z.string().min(2, "Tên phải có ít nhất 2 ký tự"),
    email: z.string().email("Email không hợp lệ"),
    password: z.string().min(8, "Mật khẩu phải có ít nhất 8 ký tự"),
    confirmPassword: z.string(),
  });

  const result = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!result.success) {
    return {
      error: result.error.issues[0].message,
    };
  }

  const { name, email, password, confirmPassword } = result.data;

  if (password !== confirmPassword) {
    return { error: "Mật khẩu xác nhận không khớp" };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Email đã được sử dụng" };
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });

  await signIn("credentials", {
    email,
    password,
    redirectTo: "/auth/onboarding",
  });

  return { success: true };
}

export async function loginUser(formData: FormData) {
  const schema = z.object({
    email: z.string().email("Email không hợp lệ"),
    password: z.string().min(1, "Vui lòng nhập mật khẩu"),
  });

  const result = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { email, password } = result.data;

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    return { success: true, redirectTo: "/dashboard" };
  } catch (error) {
    return { error: "Email hoặc mật khẩu không đúng" };
  }
}

export async function completeOnboarding(formData: FormData) {
  const schema = z.object({
    level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
    purpose: z.string().min(1),
    dailyGoal: z.coerce.number().int().min(5).max(50),
  });

  const result = schema.safeParse({
    level: formData.get("level"),
    purpose: formData.get("purpose"),
    dailyGoal: formData.get("dailyGoal"),
  });

  if (!result.success) {
    return { error: "Dữ liệu không hợp lệ" };
  }

  const { level, purpose, dailyGoal } = result.data;

  // Get current user from session
  const { auth } = await import("@/auth");
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "Vui lòng đăng nhập" };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      level: level as "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
      onboardingCompleted: true,
    },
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

  redirect("/dashboard");
}

export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Don't reveal whether email exists
    return { success: true };
  }

  const token = crypto.randomUUID();
  const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.passwordResetToken.create({
    data: { email, token, expires },
  });

  // TODO: Send email with reset link
  // For now, log to console (dev mode)
  if (process.env.NODE_ENV === "development") {
    console.log(`🔑 Password reset for ${email}: /auth/reset-password?token=${token}`);
  }

  return { success: true };
}

export async function resetPassword(token: string, password: string) {
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { token },
  });

  if (!resetToken || resetToken.expires < new Date() || resetToken.used) {
    return { error: "Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn" };
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await prisma.user.update({
    where: { email: resetToken.email },
    data: { password: hashedPassword },
  });

  await prisma.passwordResetToken.update({
    where: { token },
    data: { used: true },
  });

  return { success: true };
}
