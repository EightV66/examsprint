"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { AnswerRecord, Question } from "@/types/study-pack";

interface QuizTabProps {
  questions: Question[];
  answers: Record<string, AnswerRecord>;
  wrongQuestionIds: string[];
  onRecordAnswer: (questionId: string, selected: string, isCorrect: boolean) => void;
  onResetQuiz: () => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

function stripLeadingPrefix(option: string): string {
  return option.replace(/^[A-Da-d][\.\、\)\s：:]+\s*/, "").trim();
}

export function QuizTab({
  questions,
  answers,
  wrongQuestionIds,
  onRecordAnswer,
  onResetQuiz,
}: QuizTabProps) {
  const [filter, setFilter] = useState<"all" | "wrong">("all");
  const [revealedShortIds, setRevealedShortIds] = useState<string[]>([]);
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});

  const visibleQuestions = useMemo(() => {
    if (filter === "wrong") {
      return questions.filter((q) => wrongQuestionIds.includes(q.id));
    }
    return questions;
  }, [questions, filter, wrongQuestionIds]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter((a) => a.isCorrect).length;
  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const revealShortAnswer = (id: string) => {
    setRevealedShortIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="space-y-5">
      {/* Summary & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filter === "all"
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            全部题目 ({questions.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("wrong")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filter === "wrong"
                ? "bg-rose-600 text-white"
                : "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
            }`}
          >
            只刷错题 ({wrongQuestionIds.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span>
            已答 <strong className="text-slate-900">{answeredCount}</strong>/{questions.length}
          </span>
          <span>
            正确率{" "}
            <strong
              className={
                answeredCount === 0
                  ? "text-slate-500"
                  : accuracy >= 80
                    ? "text-emerald-600"
                    : accuracy >= 60
                      ? "text-amber-600"
                      : "text-rose-600"
              }
            >
              {answeredCount > 0 ? `${accuracy}%` : "—"}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => {
              onResetQuiz();
              setRevealedShortIds([]);
              setDraftAnswers({});
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重刷全部
          </button>
        </div>
      </div>

      {/* Question Cards */}
      {visibleQuestions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-14 text-center">
          <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-500" />
          <p className="text-sm font-semibold text-slate-700">错题本目前是空的</p>
          <p className="mt-1 text-xs text-slate-500">
            先去「全部题目」做一轮自测，答错的题会自动收录到这里。
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleQuestions.map((q, idx) => {
            const record = answers[q.id];
            const isShortRevealed = revealedShortIds.includes(q.id) || Boolean(record);

            const typeLabel =
              q.type === "single"
                ? "单选题"
                : q.type === "true_false"
                  ? "判断题"
                  : "简答题";

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-900 px-1.5 text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                      {typeLabel}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        q.difficulty === "hard"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {q.difficulty === "hard" ? "进阶" : "基础"}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      关联：{q.relatedPointTitle}
                    </span>
                  </div>

                  {record && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        record.isCorrect
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {record.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          回答正确
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" />
                          已入错题本
                        </>
                      )}
                    </span>
                  )}
                </div>

                <h3 className="text-[15px] font-semibold leading-relaxed text-slate-900">
                  {q.question}
                </h3>

                {/* Single choice */}
                {q.type === "single" && q.options && (
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {q.options.slice(0, 4).map((opt, optIdx) => {
                      const letter = OPTION_LETTERS[optIdx];
                      const isSelected = record?.selected === letter;
                      const isCorrectOpt = q.answer.toUpperCase() === letter;
                      const cleanOpt = stripLeadingPrefix(opt);

                      let styleClass =
                        "border-slate-200 bg-slate-50/50 text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40";
                      if (record) {
                        if (isCorrectOpt) {
                          styleClass =
                            "border-emerald-400 bg-emerald-50 text-emerald-900";
                        } else if (isSelected && !record.isCorrect) {
                          styleClass =
                            "border-rose-400 bg-rose-50 text-rose-900";
                        } else {
                          styleClass =
                            "border-slate-100 bg-slate-50/50 text-slate-400";
                        }
                      }

                      return (
                        <button
                          key={letter}
                          type="button"
                          onClick={() =>
                            onRecordAnswer(q.id, letter, letter === q.answer.toUpperCase())
                          }
                          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition cursor-pointer ${styleClass}`}
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white text-xs font-bold shadow-xs">
                            {letter}
                          </span>
                          <span className="leading-snug">{cleanOpt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* True / False */}
                {q.type === "true_false" && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {[
                      { val: "true", label: "正确（√）" },
                      { val: "false", label: "错误（×）" },
                    ].map((opt) => {
                      const isSelected = record?.selected === opt.val;
                      const isCorrectOpt = q.answer === opt.val;
                      let styleClass =
                        "border-slate-200 bg-slate-50/50 text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40";
                      if (record) {
                        if (isCorrectOpt) {
                          styleClass =
                            "border-emerald-400 bg-emerald-50 text-emerald-900";
                        } else if (isSelected && !record.isCorrect) {
                          styleClass =
                            "border-rose-400 bg-rose-50 text-rose-900";
                        } else {
                          styleClass =
                            "border-slate-100 bg-slate-50/50 text-slate-400";
                        }
                      }

                      return (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() =>
                            onRecordAnswer(q.id, opt.val, opt.val === q.answer)
                          }
                          className={`min-w-[130px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${styleClass}`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Short answer */}
                {q.type === "short_answer" && (
                  <div className="mt-4 space-y-3">
                    <textarea
                      value={draftAnswers[q.id] || ""}
                      onChange={(e) =>
                        setDraftAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder="先试着自己写下关键词或答题要点（也可直接看参考答案自评）…"
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                    />

                    {!isShortRevealed ? (
                      <button
                        type="button"
                        onClick={() => revealShortAnswer(q.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        查看参考答案与踩分点
                      </button>
                    ) : (
                      <div className="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                        <div>
                          <p className="mb-1 text-xs font-bold text-indigo-900">
                            参考答案：
                          </p>
                          <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-line">
                            {q.answer}
                          </p>
                        </div>

                        {q.scoringPoints && q.scoringPoints.length > 0 && (
                          <div>
                            <p className="mb-1 text-xs font-bold text-indigo-900">
                              评分踩分点：
                            </p>
                            <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
                              {q.scoringPoints.map((pt, i) => (
                                <li key={i}>{pt}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="text-xs font-medium text-slate-500">
                            自评结果：
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onRecordAnswer(q.id, "self_correct", true)
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                              record?.isCorrect === true
                                ? "border-emerald-400 bg-emerald-100 text-emerald-800"
                                : "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            答对了
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onRecordAnswer(q.id, "self_wrong", false)
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                              record?.isCorrect === false
                                ? "border-rose-400 bg-rose-100 text-rose-800"
                                : "border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                            }`}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            加入错题本
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Explanation for objective questions or revealed short answer */}
                {(record || (q.type === "short_answer" && isShortRevealed)) && (
                  <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700">
                    <span className="font-bold text-slate-900">解析：</span>
                    {q.explanation}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
