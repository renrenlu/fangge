import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://renrenlu.github.io/fangge";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "专注方格｜学生阅读前的专注热身",
  description: "为学生和高阅读量人群设计的舒尔特方格训练工具，帮助进行短时视觉搜索与注意力热身。",
  icons: {
    icon: `${siteUrl}/favicon.svg`,
    shortcut: `${siteUrl}/favicon.svg`,
  },
  openGraph: {
    title: "专注方格",
    description: "阅读前 · 3 分钟专注热身",
    type: "website",
    images: [{ url: `${siteUrl}/og.png`, width: 1536, height: 1024, alt: "专注方格阅读热身工具" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "专注方格",
    description: "阅读前 · 3 分钟专注热身",
    images: [`${siteUrl}/og.png`],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body>
    </html>
  );
}
