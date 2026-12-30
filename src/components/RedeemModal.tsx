"use client";

import React, { useState } from "react";
import { CheckCircle2, ExternalLink, Sparkles, Ticket, X } from "lucide-react";
import { redeemLocalCode } from "@/lib/storage";

interface RedeemModalProps {
  isOpen: boolean;
  credits: number;
  buyUrl: string;
  demoCodeEnabled: boolean;
  onClose: () => void;
  onCreditsUpdated: (credits: number) => void;
}

export function RedeemModal({
  isOpen,
  credits,
  buyUrl,
  demoCodeEnabled,
  onClose,
  onCreditsUpdated,
}: RedeemModalProps) {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [showBuyTip, setShowBuyTip] = useState(false);

  if (!isOpen) return null;

  const handleRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setMessage(null);

    const result = redeemLocalCode(code);
    if (!result.ok) {
      setMessage({
        type: "error",
        text: result.error,
      });
    } else {
      onCreditsUpdated(result.credits);
      setCode("");
      setMessage({
        type: "success",
        text: `兑换成功！已增加 ${result.added} 次，当前剩余 ${result.credits} 次。`,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Sparkles className="h-5 w-5 text-amber-500" />
              解锁生成次数
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              当前剩余额度：
              <strong className="text-amber-700"> {credits} 次</strong>
              （GitHub Pages 静态演示版额度保存在本地浏览器，自定义 API Key 不扣除次数）
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pricing Cards */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-xs font-semibold text-slate-600">考前急救包</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              ¥3.9
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">5 次 AI 通关包</p>
          </div>
          <div className="relative rounded-xl border-2 border-indigo-500 bg-indigo-50/50 p-3.5">
            <span className="absolute -top-2 right-2 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
              划算
            </span>
            <p className="text-xs font-semibold text-indigo-700">学期通关卡</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              ¥9.9
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">20 次全科通刷</p>
          </div>
        </div>

        {/* Buy CTA */}
        <div className="mt-3">
          {buyUrl ? (
            <a
              href={buyUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              前往获取兑换码（小红书 / 闲鱼 / 爱发电）
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setShowBuyTip((v) => !v)}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 cursor-pointer"
            >
              如何配置我的售卖发卡链接？
            </button>
          )}
          {showBuyTip && !buyUrl && (
            <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
              站长可在环境变量中设置 <code>NEXT_PUBLIC_BUY_URL</code>（填入小红书店铺/闲鱼/爱发电链接），并用 <code>REDEEM_CODES</code> 配置卡密。
            </p>
          )}
        </div>

        {/* Redeem Form */}
        <form onSubmit={handleRedeem} className="mt-5 border-t border-slate-100 pt-4">
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Ticket className="h-3.5 w-3.5 text-indigo-600" />
            已有兑换码？在此输入立即激活
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="输入兑换码（不区分大小写）"
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="submit"
              disabled={!code.trim()}
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:bg-slate-300 cursor-pointer"
            >
              兑换
            </button>
          </div>

          {demoCodeEnabled && (
            <p className="mt-2 text-[11px] text-slate-400">
              本地体验测试码：
              <button
                type="button"
                onClick={() => setCode("DEMO2026")}
                className="font-mono font-semibold text-indigo-600 underline decoration-dotted cursor-pointer"
              >
                DEMO2026
              </button>
              （可加 5 次，点击自动填入）
            </p>
          )}

          {message && (
            <div
              className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
                message.type === "success"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {message.type === "success" && (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
