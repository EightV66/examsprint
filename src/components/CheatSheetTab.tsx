"use client";

import React, { useState } from "react";
import { Check, Copy, Download, Printer } from "lucide-react";
import type { StudyPack } from "@/types/study-pack";

interface CheatSheetTabProps {
  pack: StudyPack;
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r?\n/g, "<br>");
  return `"${normalized.replace(/"/g, '""')}"`;
}

function buildMarkdown(pack: StudyPack): string {
  const lines: string[] = [];
  lines.push(`# ${pack.title}`);
  lines.push("");
  lines.push(`> 课程：${pack.courseTag || "综合"} | 来源：${pack.sourceFileName}`);
  lines.push("");
  lines.push(`## 考前总览`);
  lines.push(pack.summary);
  lines.push("");
  lines.push(`## 核心考点速背`);
  for (const kp of pack.keyPoints) {
    const stars = "★".repeat(kp.importance);
    lines.push(`### ${stars} ${kp.title}（${kp.chapter}）`);
    lines.push(kp.explanation);
    lines.push(`- **易错点**：${kp.pitfall}`);
    lines.push(`- **口诀**：${kp.mnemonic}`);
    lines.push("");
  }
  lines.push(`## 高频问答自测`);
  pack.flashcards.forEach((fc, idx) => {
    lines.push(`${idx + 1}. **Q**：${fc.front}`);
    lines.push(`   **A**：${fc.back.replace(/\n/g, " ")}`);
  });
  return lines.join("\n");
}

export function CheatSheetTab({ pack }: CheatSheetTabProps) {
  const [copied, setCopied] = useState(false);

  const corePoints = pack.keyPoints.filter((kp) => kp.importance >= 2);
  const displayPoints = corePoints.length > 0 ? corePoints : pack.keyPoints;

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdown(pack));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleExportAnkiCsv = () => {
    const header = "Front,Back,Tag";
    const rows = pack.flashcards.map((fc) =>
      [
        escapeCsvCell(fc.front),
        escapeCsvCell(fc.back),
        escapeCsvCell(fc.tag || pack.courseTag || "期末复习"),
      ].join(",")
    );
    // Add UTF-8 BOM (\uFEFF) so Excel & Anki display Chinese properly
    const csv = `\uFEFF${[header, ...rows].join("\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${pack.title.replace(/[\\/:*?"<>|]/g, "_")}_Anki.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            一页纸考前速背纸（A4 打印优化）
          </h3>
          <p className="text-xs text-slate-500">
            打印时可在系统对话框选择「另存为 PDF」发给室友或导入平板背诵。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            打印 / 存为 PDF
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                已复制 Markdown
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                复制 Markdown
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportAnkiCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            导出 Anki CSV
          </button>
        </div>
      </div>

      {/* Printable A4 Sheet */}
      <article className="print-sheet mx-auto max-w-[820px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <header className="border-b-2 border-slate-900 pb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
              {pack.title} · 考前速背纸
            </h2>
            <span className="text-xs font-semibold text-indigo-700">
              {pack.courseTag || "期末冲刺"}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {pack.summary}
          </p>
        </header>

        {/* Core Key Points */}
        <section className="mt-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <span className="inline-block h-4 w-1 rounded-full bg-indigo-600" />
            高频必背考点（★★★ / ★★）
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {displayPoints.map((kp) => (
              <div
                key={kp.id}
                className="print-avoid-break rounded-xl border border-slate-200 p-3"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    {kp.title}
                  </span>
                  <span className="shrink-0 text-[10px] font-semibold text-amber-500">
                    {"★".repeat(kp.importance)}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-700">
                  {kp.explanation}
                </p>
                <p className="mt-1.5 rounded bg-indigo-50 px-2 py-1 text-[10px] font-medium text-indigo-900">
                  口诀：{kp.mnemonic}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Condensed Q&A */}
        <section className="mt-6">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <span className="inline-block h-4 w-1 rounded-full bg-emerald-600" />
            考前快问快答清单
          </h3>
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
            {pack.flashcards.map((fc, idx) => (
              <div
                key={fc.id}
                className="print-avoid-break px-3.5 py-2.5 text-[11px] leading-relaxed"
              >
                <p className="font-bold text-slate-900">
                  {idx + 1}. {fc.front}
                </p>
                <p className="mt-0.5 text-slate-600 whitespace-pre-line">
                  答：{fc.back}
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-5 border-t border-slate-100 pt-3 text-center text-[10px] text-slate-400">
          由「考前通关包 ExamSprint」自动整理 · 祝考试顺利稳过！
        </footer>
      </article>
    </div>
  );
}
