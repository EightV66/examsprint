"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ClipboardList,
  KeyRound,
  Layers,
  Printer,
} from "lucide-react";
import type { StudyPack, StudyProgress } from "@/types/study-pack";
import { CheatSheetTab } from "./CheatSheetTab";
import { FlashcardsTab } from "./FlashcardsTab";
import { KeyPointsTab } from "./KeyPointsTab";
import { QuizTab } from "./QuizTab";

type StudyTabId = "keypoints" | "quiz" | "flashcards" | "cheatsheet";

interface StudyDashboardProps {
  pack: StudyPack;
  progress: StudyProgress;
  onBack: () => void;
  onOpenSettings: () => void;
  onTogglePointMastered: (pointId: string) => void;
  onRecordAnswer: (questionId: string, selected: string, isCorrect: boolean) => void;
  onResetQuiz: () => void;
  onSetCardKnown: (cardId: string, known: boolean) => void;
}

export function StudyDashboard({
  pack,
  progress,
  onBack,
  onOpenSettings,
  onTogglePointMastered,
  onRecordAnswer,
  onResetQuiz,
  onSetCardKnown,
}: StudyDashboardProps) {
  const [activeTab, setActiveTab] = useState<StudyTabId>("keypoints");

  const masteryPct =
    pack.keyPoints.length > 0
      ? Math.round((progress.masteredPointIds.length / pack.keyPoints.length) * 100)
      : 0;

  const answeredList = Object.values(progress.answers);
  const accuracyPct =
    answeredList.length > 0
      ? Math.round(
          (answeredList.filter((a) => a.isCorrect).length / answeredList.length) * 100
        )
      : null;

  const tabs: { id: StudyTabId; label: string; icon: React.ElementType; badge?: number }[] = [
    {
      id: "keypoints",
      label: "重点考纲",
      icon: BookOpen,
      badge: pack.keyPoints.length,
    },
    {
      id: "quiz",
      label: "刷题测验",
      icon: ClipboardList,
      badge: pack.questions.length,
    },
    {
      id: "flashcards",
      label: "速背闪卡",
      icon: Layers,
      badge: pack.flashcards.length,
    },
    {
      id: "cheatsheet",
      label: "A4 速背纸",
      icon: Printer,
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header Card (hidden in print) */}
      <div className="no-print mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                上传新课件
              </button>
              {pack.courseTag && (
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {pack.courseTag}
                </span>
              )}
              {pack.mode === "demo" ? (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  演示预览版
                </span>
              ) : (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  AI 精编版
                </span>
              )}
            </div>

            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              {pack.title}
            </h1>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              {pack.summary}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              来源：{pack.sourceFileName} · {pack.sourceCharCount.toLocaleString()} 字
              {pack.pageCount ? ` · ${pack.pageCount} 页` : ""}
              {pack.truncated ? "（长文档已智能抽样）" : ""}
            </p>
          </div>
        </div>

        {/* Demo Banner */}
        {pack.mode === "demo" && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                当前页面是<strong>本地文本切片演示预览</strong>。配置 DeepSeek 等 API Key 后，即可让 AI 重新精炼考纲、生成干扰项精准的选择题和速记口诀。
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5" />
              去配置 API Key
            </button>
          </div>
        )}

        {/* Progress Metrics */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-slate-500">考点掌握率</p>
            <p className="mt-0.5 text-lg font-extrabold text-indigo-700">
              {masteryPct}%
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-slate-500">刷题正确率</p>
            <p className="mt-0.5 text-lg font-extrabold text-emerald-700">
              {accuracyPct === null ? "—" : `${accuracyPct}%`}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-slate-500">待攻克错题</p>
            <p className="mt-0.5 text-lg font-extrabold text-rose-600">
              {progress.wrongQuestionIds.length} 题
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-slate-500">闪卡已记住</p>
            <p className="mt-0.5 text-lg font-extrabold text-amber-600">
              {progress.knownFlashcardIds.length} / {pack.flashcards.length}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Nav (hidden in print) */}
      <div className="no-print mb-5 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm cursor-pointer ${
                isActive
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {typeof tab.badge === "number" && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-indigo-500 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      {activeTab === "keypoints" && (
        <KeyPointsTab
          keyPoints={pack.keyPoints}
          masteredPointIds={progress.masteredPointIds}
          onToggleMastered={onTogglePointMastered}
        />
      )}

      {activeTab === "quiz" && (
        <QuizTab
          questions={pack.questions}
          answers={progress.answers}
          wrongQuestionIds={progress.wrongQuestionIds}
          onRecordAnswer={onRecordAnswer}
          onResetQuiz={onResetQuiz}
        />
      )}

      {activeTab === "flashcards" && (
        <FlashcardsTab
          flashcards={pack.flashcards}
          knownFlashcardIds={progress.knownFlashcardIds}
          onSetCardKnown={onSetCardKnown}
        />
      )}

      {activeTab === "cheatsheet" && <CheatSheetTab pack={pack} />}
    </main>
  );
}
