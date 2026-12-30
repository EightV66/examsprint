"use client";

import React from "react";
import { BookOpen, Trash2, X } from "lucide-react";
import type { StudyPack, StudyProgress } from "@/types/study-pack";

interface HistoryDrawerProps {
  isOpen: boolean;
  packs: StudyPack[];
  activePackId: string | null;
  progressMap: Record<string, StudyProgress>;
  onClose: () => void;
  onSelectPack: (packId: string) => void;
  onDeletePack: (packId: string) => void;
}

export function HistoryDrawer({
  isOpen,
  packs,
  activePackId,
  progressMap,
  onClose,
  onSelectPack,
  onDeletePack,
}: HistoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-sm flex-col border-l border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4.5 w-4.5 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">
              我的历史通关包 ({packs.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {packs.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              还没有保存的通关包，上传课件或体验示例后会自动保存在本地浏览器。
            </div>
          ) : (
            packs.map((pack) => {
              const prog = progressMap[pack.id];
              const mastered = prog ? prog.masteredPointIds.length : 0;
              const wrongCount = prog ? prog.wrongQuestionIds.length : 0;
              const isActive = pack.id === activePackId;

              return (
                <div
                  key={pack.id}
                  onClick={() => {
                    onSelectPack(pack.id);
                    onClose();
                  }}
                  className={`group flex items-start justify-between gap-2 rounded-xl border p-3.5 transition cursor-pointer ${
                    isActive
                      ? "border-indigo-400 bg-indigo-50/60"
                      : "border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-bold text-slate-900">
                        {pack.title}
                      </span>
                      {pack.mode === "demo" && (
                        <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                          演示
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      考点 {mastered}/{pack.keyPoints.length} · 题量{" "}
                      {pack.questions.length} · 错题 {wrongCount}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeletePack(pack.id);
                    }}
                    className="rounded-lg p-1.5 text-slate-300 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    title="删除此题包"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-slate-100 px-5 py-3 text-[11px] text-slate-400">
          所有题包与刷题进度均保存在本地浏览器，最多保留最近 20 份。
        </div>
      </aside>
    </div>
  );
}
