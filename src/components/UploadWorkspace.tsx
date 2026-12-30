"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  ClipboardList,
  FileText,
  FileUp,
  Layers,
  Loader2,
  Printer,
  Sparkles,
  Upload,
  X,
  Zap,
} from "lucide-react";
import type { Difficulty } from "@/types/study-pack";

interface UploadWorkspaceProps {
  isGenerating: boolean;
  error: string | null;
  hasServerAiKey: boolean;
  hasCustomKey: boolean;
  onClearError: () => void;
  onGenerate: (payload: {
    file?: File;
    rawText?: string;
    courseTag: string;
    difficulty: Difficulty;
    questionCount: 8 | 15;
  }) => void;
  onTrySample: () => void;
  onOpenSettings: () => void;
}

const PROGRESS_STAGES = [
  "正在解析课件结构与页面文字…",
  "正在提炼高频考点与易错陷阱…",
  "正在生成单选 / 判断 / 简答套题…",
  "正在制作速背闪卡与 A4 速背纸…",
];

export function UploadWorkspace({
  isGenerating,
  error,
  hasServerAiKey,
  hasCustomKey,
  onClearError,
  onGenerate,
  onTrySample,
  onOpenSettings,
}: UploadWorkspaceProps) {
  const [inputMode, setInputMode] = useState<"file" | "text">("file");
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState("");
  const [courseTag, setCourseTag] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("basic");
  const [questionCount, setQuestionCount] = useState<8 | 15>(8);
  const [isDragging, setIsDragging] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isGenerating) return;
    let step = 0;
    const timer = window.setInterval(() => {
      step = (step + 1) % PROGRESS_STAGES.length;
      setStageIdx(step);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  const handleFilePick = (picked: File | null) => {
    if (!picked) return;
    onClearError();
    setFile(picked);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating) return;
    onClearError();
    setStageIdx(0);

    if (inputMode === "file") {
      if (!file) return;
      onGenerate({ file, courseTag, difficulty, questionCount });
    } else {
      if (rawText.trim().length < 30) return;
      onGenerate({ rawText: rawText.trim(), courseTag, difficulty, questionCount });
    }
  };

  const canSubmit =
    !isGenerating &&
    (inputMode === "file" ? Boolean(file) : rawText.trim().length >= 30);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero */}
      <div className="text-center">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          期末复习神器 · 支持 PPTX / PDF / TXT / MD
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.15]">
          把厚厚一沓课件
          <br className="sm:hidden" />
          <span className="text-indigo-600"> 一键变成刷题通关包</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          不用再对着几百页 PPT 发呆，也不用在聊天框里反复调 Prompt。
          自动提炼<strong>星级考点、交互式套题 + 错题本、3D 速背闪卡、可打印 A4 速背纸</strong>。
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={isGenerating}
            onClick={() => {
              setStageIdx(0);
              onTrySample();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60 cursor-pointer"
          >
            <Zap className="h-4 w-4 text-amber-500" />
            0 秒试玩《计算机网络》示例
          </button>

          {!hasServerAiKey && !hasCustomKey && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
            >
              配置 DeepSeek Key 开启完整 AI
            </button>
          )}
        </div>
      </div>

      {/* Mode info strip when neither server nor custom key is set */}
      {!hasServerAiKey && !hasCustomKey && (
        <div className="mx-auto mt-6 flex max-w-2xl items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            当前为<strong>纯前端静态版（免 Key 演示模式）</strong>：文件仅在你的浏览器本地解析，不会上传到任何第三方服务器；填入 DeepSeek Key（点击右上角「AI 设置」，仅保存在本地浏览器）即可开启完整 AI 出题。
          </div>
        </div>
      )}

      {/* Main Workspace Card */}
      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 sm:p-7"
      >
        {/* Mode Tabs */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setInputMode("file");
                onClearError();
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
                inputMode === "file"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <FileUp className="h-4 w-4" />
              上传课件文件
            </button>
            <button
              type="button"
              onClick={() => {
                setInputMode("text");
                onClearError();
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
                inputMode === "text"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <FileText className="h-4 w-4" />
              粘贴笔记/大纲
            </button>
          </div>

          <span className="hidden text-xs text-slate-400 sm:inline">
            最大支持 20 MB
          </span>
        </div>

        {/* File Dropzone or Textarea */}
        {inputMode === "file" ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) handleFilePick(dropped);
            }}
            onClick={() => !isGenerating && fileInputRef.current?.click()}
            className={`relative flex min-h-[190px] flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition cursor-pointer ${
              isDragging
                ? "border-indigo-500 bg-indigo-50/70"
                : file
                  ? "border-emerald-300 bg-emerald-50/40"
                  : "border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-indigo-50/30"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pptx,.pdf,.txt,.md"
              className="hidden"
              onChange={(e) => {
                const picked = e.target.files?.[0] || null;
                handleFilePick(picked);
              }}
            />

            {file ? (
              <div className="flex flex-col items-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <FileText className="h-6 w-6" />
                </div>
                <p className="max-w-md truncate text-sm font-semibold text-slate-900">
                  {file.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB · 点击可更换文件
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="mt-3 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  移除
                </button>
              </div>
            ) : (
              <>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                  <Upload className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  拖拽课件到这里，或<span className="text-indigo-600">点击选择文件</span>
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  支持 .pptx、.pdf、.txt、.md（旧版 .ppt 请另存为 .pptx）
                </p>
              </>
            )}
          </div>
        ) : (
          <div>
            <textarea
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                if (error) onClearError();
              }}
              placeholder="在这里粘贴老师发的复习提纲、重点笔记、课本章节或 PPT 文字（至少 30 个字）…"
              rows={7}
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
              <span>提示：内容越具体，生成的题目越贴合你们老师考点。</span>
              <span className={rawText.trim().length >= 30 ? "text-emerald-600 font-medium" : ""}>
                {rawText.trim().length} 字
              </span>
            </div>
          </div>
        )}

        {/* Options Row */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              课程标签（选填）
            </label>
            <input
              type="text"
              value={courseTag}
              onChange={(e) => setCourseTag(e.target.value)}
              placeholder="如：数据结构 / 高数下"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              复习目标难度
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setDifficulty("basic")}
                className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                  difficulty === "basic"
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                基础过线
              </button>
              <button
                type="button"
                onClick={() => setDifficulty("hard")}
                className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                  difficulty === "hard"
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                冲刺高分
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              生成题量
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setQuestionCount(8)}
                className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                  questionCount === 8
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                8 题速刷
              </button>
              <button
                type="button"
                onClick={() => setQuestionCount(15)}
                className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                  questionCount === 15
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                15 题完整
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none cursor-pointer"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{PROGRESS_STAGES[stageIdx]}</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>
                {hasServerAiKey || hasCustomKey
                  ? "一键生成期末刷题通关包"
                  : "解析课件并生成演示预览包"}
              </span>
            </>
          )}
        </button>

        {isGenerating && (
          <p className="mt-2.5 text-center text-xs text-slate-500">
            AI 正在认真通读课件并出题，通常需要 15–40 秒，请勿关闭页面…
          </p>
        )}
      </form>

      {/* Feature Highlights */}
      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: BookOpen,
            title: "重点考纲速览",
            desc: "按三星重要度标出必考机制、易错陷阱与速记口诀。",
            color: "bg-indigo-50 text-indigo-600",
          },
          {
            icon: ClipboardList,
            title: "交互刷题 & 错题本",
            desc: "覆盖单选、判断、简答踩分自评，答错自动归集重练。",
            color: "bg-emerald-50 text-emerald-600",
          },
          {
            icon: Layers,
            title: "3D 速背闪卡",
            desc: "支持键盘 Space 翻卡、方向键切题，碎片时间极速过。",
            color: "bg-amber-50 text-amber-600",
          },
          {
            icon: Printer,
            title: "A4 速背纸 & Anki",
            desc: "一键打印 / 存为 PDF，或导出 UTF-8 CSV 导入 Anki。",
            color: "bg-rose-50 text-rose-600",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
          >
            <div
              className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl ${item.color}`}
            >
              <item.icon className="h-4.5 w-4.5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {item.desc}
            </p>
          </div>
        ))}
      </section>
    </main>
  );
}
