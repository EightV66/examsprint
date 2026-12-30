import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "考前通关包 ExamSprint · 课件一键变期末刷题包",
  description:
    "上传课程 PPT / PDF / 笔记，一键生成重点考纲速览、交互式刷题测验、错题本、速背闪卡与可打印 A4 考前速背纸。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full bg-[#F8FAFC] text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
