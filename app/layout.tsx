import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/lib/providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "EngLearn | Học tiếng Anh thông minh cho người Việt",
    template: "%s | EngLearn",
  },
  description:
    "Học 3000 từ tiếng Anh thông dụng và 1000+ thuật ngữ IT. Flashcards, SRS, bài tập đa dạng, theo dõi tiến độ cá nhân hóa.",
  keywords: [
    "học tiếng Anh",
    "từ vựng tiếng Anh",
    "IT English",
    "flashcards",
    "SRS",
    "học từ vựng",
    "tiếng Anh chuyên ngành",
    "tiếng Anh A1 A2 B1 B2",
  ],
  authors: [{ name: "EngLearn" }],
  creator: "EngLearn",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    title: "EngLearn | Học tiếng Anh thông minh cho người Việt",
    description: "Học 3000 từ tiếng Anh thông dụng và 1000+ thuật ngữ IT",
    locale: "vi_VN",
    type: "website",
    url: "/",
    siteName: "EngLearn",
  },
  twitter: {
    card: "summary_large_image",
    title: "EngLearn | Học tiếng Anh thông minh",
    description: "Học 3000 từ tiếng Anh + 1000+ thuật ngữ IT",
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
