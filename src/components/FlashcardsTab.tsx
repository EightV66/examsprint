"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Star,
} from "lucide-react";
import type { Flashcard } from "@/types/study-pack";

interface FlashcardsTabProps {
  flashcards: Flashcard[];
  knownFlashcardIds: string[];
  onSetCardKnown: (cardId: string, known: boolean) => void;
}

export function FlashcardsTab({
  flashcards,
  knownFlashcardIds,
  onSetCardKnown,
}: FlashcardsTabProps) {
  const [onlyUnknown, setOnlyUnknown] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    if (!onlyUnknown) return flashcards;
    return flashcards.filter((fc) => !knownFlashcardIds.includes(fc.id));
  }, [flashcards, onlyUnknown, knownFlashcardIds]);

  const safeIdx = deck.length > 0 ? Math.min(currentIdx, deck.length - 1) : 0;
  const activeCard = deck[safeIdx];

  const goPrev = () => {
    setFlipped(false);
    setCurrentIdx((prev) => (prev <= 0 ? Math.max(0, deck.length - 1) : prev - 1));
  };

  const goNext = () => {
    setFlipped(false);
    setCurrentIdx((prev) => (prev >= deck.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!activeCard) return;

      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        setFlipped(false);
        setCurrentIdx((prev) => (prev >= deck.length - 1 ? 0 : prev + 1));
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        setFlipped(false);
        setCurrentIdx((prev) => (prev <= 0 ? Math.max(0, deck.length - 1) : prev - 1));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCard, deck.length]);

  const knownPct =
    flashcards.length > 0
      ? Math.round((knownFlashcardIds.length / flashcards.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyUnknown}
            onChange={(e) => {
              setOnlyUnknown(e.target.checked);
              setCurrentIdx(0);
              setFlipped(false);
            }}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          只看未记住 ({flashcards.length - knownFlashcardIds.length})
        </label>

        <div className="text-xs text-slate-500">
          进度：<strong className="text-emerald-600">{knownFlashcardIds.length}</strong> /{" "}
          {flashcards.length}（{knownPct}%）
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${knownPct}%` }}
        />
      </div>

      {!activeCard ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 py-14 text-center">
          <Check className="mx-auto mb-2 h-8 w-8 text-emerald-600" />
          <p className="text-sm font-bold text-slate-800">全部闪卡都已记住！</p>
          <button
            type="button"
            onClick={() => setOnlyUnknown(false)}
            className="mt-3 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-600 shadow-xs ring-1 ring-slate-200 hover:bg-slate-50 cursor-pointer"
          >
            查看全部闪卡
          </button>
        </div>
      ) : (
        <>
          {/* 3D Flip Card */}
          <div
            className="perspective-1000 cursor-pointer select-none"
            onClick={() => setFlipped((f) => !f)}
          >
            <div
              className={`transform-style-3d relative min-h-[290px] w-full transition-transform duration-500 ${
                flipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Front */}
              <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm shadow-slate-200/70">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {activeCard.tag}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${
                          n <= activeCard.importance
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="my-auto py-6 text-center">
                  <p className="mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    问题 · 卡片 {safeIdx + 1} / {deck.length}
                  </p>
                  <h3 className="text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
                    {activeCard.front}
                  </h3>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>点击卡片或按 Space 查看答案</span>
                </div>
              </div>

              {/* Back */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-slate-50 p-7 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    核心答案
                  </span>
                  <span className="text-xs text-slate-400">{activeCard.tag}</span>
                </div>

                <div className="my-auto py-4">
                  <p className="text-base leading-relaxed text-slate-800 whitespace-pre-line sm:text-lg">
                    {activeCard.back}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs text-indigo-400">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>再次点击翻回问题</span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              上一张
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onSetCardKnown(activeCard.id, false);
                  goNext();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                再复习
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetCardKnown(activeCard.id, true);
                  if (!onlyUnknown) goNext();
                  else setFlipped(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                {knownFlashcardIds.includes(activeCard.id) ? "已记住 ✓" : "已记住"}
              </button>
            </div>

            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              下一张
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <p className="text-center text-[11px] text-slate-400">
            快捷键：Space 翻卡 · ← / → 切换上一张或下一张
          </p>
        </>
      )}
    </div>
  );
}
