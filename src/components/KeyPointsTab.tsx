"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Check, Lightbulb, Star } from "lucide-react";
import type { KeyPoint } from "@/types/study-pack";

interface KeyPointsTabProps {
  keyPoints: KeyPoint[];
  masteredPointIds: string[];
  onToggleMastered: (pointId: string) => void;
}

type FilterMode = "all" | "high" | "unmastered";

function renderStars(count: 1 | 2 | 3) {
  return (
    <span className="inline-flex items-center gap-0.5" title={`重要度 ${count}/3`}>
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          className={`h-3.5 w-3.5 ${
            n <= count ? "fill-amber-400 text-amber-400" : "text-slate-200"
          }`}
        />
      ))}
    </span>
  );
}

export function KeyPointsTab({
  keyPoints,
  masteredPointIds,
  onToggleMastered,
}: KeyPointsTabProps) {
  const [filter, setFilter] = useState<FilterMode>("all");

  const filteredPoints = useMemo(() => {
    if (filter === "high") return keyPoints.filter((kp) => kp.importance === 3);
    if (filter === "unmastered")
      return keyPoints.filter((kp) => !masteredPointIds.includes(kp.id));
    return keyPoints;
  }, [keyPoints, filter, masteredPointIds]);

  const highCount = useMemo(
    () => keyPoints.filter((kp) => kp.importance === 3).length,
    [keyPoints]
  );
  const unmasteredCount = useMemo(
    () => keyPoints.filter((kp) => !masteredPointIds.includes(kp.id)).length,
    [keyPoints, masteredPointIds]
  );

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all" as const, label: `全部 (${keyPoints.length})` },
            { id: "high" as const, label: `★★★ 必考 (${highCount})` },
            { id: "unmastered" as const, label: `未掌握 (${unmasteredCount})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                filter === item.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-500">
          已掌握{" "}
          <span className="font-bold text-emerald-600">
            {masteredPointIds.length}
          </span>{" "}
          / {keyPoints.length} 个考点
        </p>
      </div>

      {/* Cards */}
      {filteredPoints.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
          当前筛选下没有考点，太棒了！
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredPoints.map((kp) => {
            const isMastered = masteredPointIds.includes(kp.id);
            return (
              <article
                key={kp.id}
                className={`flex flex-col rounded-2xl border bg-white p-5 transition ${
                  isMastered
                    ? "border-emerald-200 bg-emerald-50/20"
                    : "border-slate-200 shadow-xs hover:border-indigo-200"
                }`}
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {kp.chapter}
                      </span>
                      {renderStars(kp.importance)}
                    </div>
                    <h3 className="text-base font-bold leading-snug text-slate-900">
                      {kp.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleMastered(kp.id)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      isMastered
                        ? "border-emerald-300 bg-emerald-100 text-emerald-800"
                        : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {isMastered ? "已掌握" : "标记掌握"}
                  </button>
                </div>

                <p className="text-sm leading-relaxed text-slate-700">
                  {kp.explanation}
                </p>

                <div className="mt-auto space-y-2.5 pt-4">
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3 py-2.5 text-xs leading-relaxed text-amber-900">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <div>
                      <span className="font-bold">易错点：</span>
                      {kp.pitfall}
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-xl border border-indigo-200/70 bg-indigo-50/70 px-3 py-2.5 text-xs leading-relaxed text-indigo-900">
                    <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    <div>
                      <span className="font-bold">速记口诀：</span>
                      {kp.mnemonic}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
