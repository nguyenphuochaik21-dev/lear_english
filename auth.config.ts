import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/auth/login",
    newUser: "/auth/onboarding",
    error: "/auth/error",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnProtected =
        nextUrl.pathname.startsWith("/dashboard") ||
        nextUrl.pathname.startsWith("/learn") ||
        nextUrl.pathname.startsWith("/review") ||
        nextUrl.pathname.startsWith("/flashcards") ||
        nextUrl.pathname.startsWith("/progress") ||
        nextUrl.pathname.startsWith("/my-lessons") ||
        nextUrl.pathname.startsWith("/settings") ||
        nextUrl.pathname.startsWith("/collections") ||
        nextUrl.pathname.startsWith("/dictionary") ||
        nextUrl.pathname.startsWith("/words/");

      const isOnAdmin =
        nextUrl.pathname.startsWith("/admin");

      if (isOnProtected) {
        if (isLoggedIn) return true;
        return false; // redirect to login
      }

      if (isOnAdmin) {
        if (isLoggedIn && auth?.user?.role === "ADMIN") return true;
        return false;
      }

      return true;
    },
  },
  providers: [], // providers are in auth.ts - this config only for middleware
} satisfies NextAuthConfig;
