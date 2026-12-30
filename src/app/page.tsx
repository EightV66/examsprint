"use client";

import React, { useEffect, useState } from "react";
import { ApiSettingsModal } from "@/components/ApiSettingsModal";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { Navbar } from "@/components/Navbar";
import { RedeemModal } from "@/components/RedeemModal";
import { StudyDashboard } from "@/components/StudyDashboard";
import { UploadWorkspace } from "@/components/UploadWorkspace";
import { generateStudyPackWithAI } from "@/lib/ai";
import { parseCoursewareFile, prepareTextForAI } from "@/lib/parser";
import { SAMPLE_STUDY_PACK, buildDemoPackFromText } from "@/lib/sample-pack";
import {
  clearApiSettings,
  deletePackData,
  loadAllProgress,
  loadApiSettings,
  loadLocalWallet,
  loadSavedPacks,
  saveApiSettings,
  savePackProgress,
  savePacks,
} from "@/lib/storage";
import {
  createEmptyProgress,
  type ApiSettings,
  type Difficulty,
  type StudyPack,
  type StudyProgress,
  type WalletInfo,
} from "@/types/study-pack";

const DEFAULT_SETTINGS: ApiSettings = {
  apiKey: "",
  baseUrl: "https://api.deepseek.com/v1",
  model: "deepseek-chat",
};

function deriveTitleFromFile(fileName: string, courseTag: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, "").trim();
  if (withoutExt && withoutExt !== "courseware") {
    return `${withoutExt} · 期末通关包`;
  }
  return courseTag ? `${courseTag} · 期末通关包` : "课程笔记 · 期末通关包";
}

export default function HomePage() {
  const [packs, setPacks] = useState<StudyPack[]>([]);
  const [activePackId, setActivePackId] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, StudyProgress>>({});
  const [settings, setSettings] = useState<ApiSettings>(DEFAULT_SETTINGS);

  const [wallet, setWallet] = useState<WalletInfo>({
    credits: 2,
    hasServerAiKey: false,
    buyUrl: "",
    demoCodeEnabled: true,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [redeemOpen, setRedeemOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Hydrate client localStorage (pure static edition)
  useEffect(() => {
    const hydrateId = window.requestAnimationFrame(() => {
      setPacks(loadSavedPacks());
      setProgressMap(loadAllProgress());
      setSettings(loadApiSettings());
      const localWallet = loadLocalWallet();
      setWallet({
        credits: localWallet.credits,
        hasServerAiKey: false,
        buyUrl: "",
        demoCodeEnabled: true,
      });
    });

    return () => window.cancelAnimationFrame(hydrateId);
  }, []);

  const activePack = activePackId
    ? packs.find((p) => p.id === activePackId) || null
    : null;

  const activeProgress: StudyProgress = activePack
    ? progressMap[activePack.id] || createEmptyProgress()
    : createEmptyProgress();

  const upsertAndOpenPack = (pack: StudyPack) => {
    setPacks((prev) => {
      const next = [pack, ...prev.filter((p) => p.id !== pack.id)].slice(0, 20);
      savePacks(next);
      return next;
    });
    setActivePackId(pack.id);
  };

  const updateProgress = (
    packId: string,
    updater: (prev: StudyProgress) => StudyProgress
  ) => {
    setProgressMap((prev) => {
      const current = prev[packId] || createEmptyProgress();
      const updated = updater(current);
      savePackProgress(packId, updated);
      return { ...prev, [packId]: updated };
    });
  };

  const handleGenerate = async (payload: {
    file?: File;
    rawText?: string;
    courseTag: string;
    difficulty: Difficulty;
    questionCount: 8 | 15;
  }) => {
    setIsGenerating(true);
    setError(null);

    try {
      let extractedText = "";
      let sourceFileName = "粘贴的课程笔记";
      let pageCount: number | undefined;

      if (payload.file) {
        const parsed = await parseCoursewareFile(payload.file);
        extractedText = parsed.text;
        sourceFileName = parsed.sourceFileName;
        pageCount = parsed.pageCount;
      } else if (payload.rawText && payload.rawText.trim()) {
        const trimmed = payload.rawText.trim();
        if (trimmed.length < 30) {
          setError("输入的笔记内容过短（至少需要 30 个字符），请再补充一些课件要点。");
          return;
        }
        extractedText = trimmed;
        sourceFileName = payload.courseTag
          ? `${payload.courseTag}_笔记.txt`
          : "手动粘贴笔记.txt";
      } else {
        setError("请先上传课件文件（.pptx/.pdf/.txt/.md）或粘贴复习笔记。");
        return;
      }

      const prepared = prepareTextForAI(extractedText, 28000);
      const title = deriveTitleFromFile(sourceFileName, payload.courseTag);

      if (settings.apiKey.trim()) {
        const pack = await generateStudyPackWithAI({
          text: prepared.text,
          title,
          courseTag: payload.courseTag,
          sourceFileName,
          sourceCharCount: extractedText.length,
          pageCount,
          truncated: prepared.truncated,
          difficulty: payload.difficulty,
          questionCount: payload.questionCount,
          apiKey: settings.apiKey.trim(),
          baseUrl: settings.baseUrl.trim() || "https://api.deepseek.com/v1",
          model: settings.model.trim() || "deepseek-chat",
        });
        upsertAndOpenPack(pack);
        return;
      }

      const demoPack = buildDemoPackFromText({
        title,
        courseTag: payload.courseTag,
        sourceFileName,
        text: extractedText,
        pageCount,
        truncated: prepared.truncated,
      });
      upsertAndOpenPack(demoPack);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "生成失败，请检查文件或模型设置后重试。";
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTrySample = () => {
    setError(null);
    upsertAndOpenPack(SAMPLE_STUDY_PACK);
  };

  const handleTogglePointMastered = (pointId: string) => {
    if (!activePack) return;
    updateProgress(activePack.id, (prev) => {
      const exists = prev.masteredPointIds.includes(pointId);
      return {
        ...prev,
        masteredPointIds: exists
          ? prev.masteredPointIds.filter((id) => id !== pointId)
          : [...prev.masteredPointIds, pointId],
      };
    });
  };

  const handleRecordAnswer = (
    questionId: string,
    selected: string,
    isCorrect: boolean
  ) => {
    if (!activePack) return;
    updateProgress(activePack.id, (prev) => {
      const wrongSet = new Set(prev.wrongQuestionIds);
      if (isCorrect) {
        wrongSet.delete(questionId);
      } else {
        wrongSet.add(questionId);
      }
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [questionId]: { selected, isCorrect },
        },
        wrongQuestionIds: Array.from(wrongSet),
      };
    });
  };

  const handleResetQuiz = () => {
    if (!activePack) return;
    updateProgress(activePack.id, (prev) => ({
      ...prev,
      answers: {},
      wrongQuestionIds: [],
    }));
  };

  const handleSetCardKnown = (cardId: string, known: boolean) => {
    if (!activePack) return;
    updateProgress(activePack.id, (prev) => {
      const set = new Set(prev.knownFlashcardIds);
      if (known) set.add(cardId);
      else set.delete(cardId);
      return {
        ...prev,
        knownFlashcardIds: Array.from(set),
      };
    });
  };

  const handleDeletePack = (packId: string) => {
    deletePackData(packId);
    setPacks((prev) => prev.filter((p) => p.id !== packId));
    setProgressMap((prev) => {
      const copy = { ...prev };
      delete copy[packId];
      return copy;
    });
    if (activePackId === packId) {
      setActivePackId(null);
    }
  };

  const handleSaveSettings = (next: ApiSettings) => {
    setSettings(next);
    saveApiSettings(next);
  };

  const handleClearSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    clearApiSettings();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        historyCount={packs.length}
        credits={wallet.credits}
        hasCustomKey={Boolean(settings.apiKey.trim())}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenRedeem={() => setRedeemOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onGoHome={() => setActivePackId(null)}
      />

      <div className="flex-1">
        {activePack ? (
          <StudyDashboard
            pack={activePack}
            progress={activeProgress}
            onBack={() => setActivePackId(null)}
            onOpenSettings={() => setSettingsOpen(true)}
            onTogglePointMastered={handleTogglePointMastered}
            onRecordAnswer={handleRecordAnswer}
            onResetQuiz={handleResetQuiz}
            onSetCardKnown={handleSetCardKnown}
          />
        ) : (
          <UploadWorkspace
            isGenerating={isGenerating}
            error={error}
            hasServerAiKey={wallet.hasServerAiKey}
            hasCustomKey={Boolean(settings.apiKey.trim())}
            onClearError={() => setError(null)}
            onGenerate={handleGenerate}
            onTrySample={handleTrySample}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}
      </div>

      <footer className="no-print border-t border-slate-200/70 py-5 text-center text-xs text-slate-400">
        考前通关包 ExamSprint · 课件解析与复习进度本地保存，不上传无关隐私数据
      </footer>

      <HistoryDrawer
        isOpen={historyOpen}
        packs={packs}
        activePackId={activePackId}
        progressMap={progressMap}
        onClose={() => setHistoryOpen(false)}
        onSelectPack={(id) => setActivePackId(id)}
        onDeletePack={handleDeletePack}
      />

      <RedeemModal
        isOpen={redeemOpen}
        credits={wallet.credits}
        buyUrl={wallet.buyUrl}
        demoCodeEnabled={wallet.demoCodeEnabled}
        onClose={() => setRedeemOpen(false)}
        onCreditsUpdated={(credits) => setWallet((prev) => ({ ...prev, credits }))}
      />

      <ApiSettingsModal
        isOpen={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
        onClear={handleClearSettings}
      />
    </div>
  );
}
