"use client";

import React from "react";
import { BookOpenCheck, History, KeyRound, Sparkles } from "lucide-react";

interface NavbarProps {
  historyCount: number;
  credits: number;
  hasCustomKey: boolean;
  onOpenHistory: () => void;
  onOpenRedeem: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
}

export function Navbar({
  historyCount,
  credits,
  hasCustomKey,
  onOpenHistory,
  onOpenRedeem,
  onOpenSettings,
  onGoHome,
}: NavbarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-85 cursor-pointer"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
            <BookOpenCheck className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-bold tracking-tight text-slate-900">
                考前通关包
              </span>
              <span className="hidden rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 sm:inline-block">
                ExamSprint
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-500 sm:block">
              课件一键变期末刷题通关包
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 sm:px-3 cursor-pointer"
            title="历史通关包"
          >
            <History className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden sm:inline">我的题包</span>
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
              {historyCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenRedeem}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 sm:px-3 cursor-pointer"
            title="查看剩余次数或兑换激活码"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            <span>{credits} 次</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition sm:px-3 cursor-pointer ${
              hasCustomKey
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            }`}
            title="自定义 AI API 设置"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {hasCustomKey ? "已配 Key" : "AI 设置"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
