import { createEmptyProgress, type ApiSettings, type StudyPack, type StudyProgress } from "@/types/study-pack";

const PACKS_KEY = "examsprint_packs_v1";
const PROGRESS_KEY = "examsprint_progress_v1";
const SETTINGS_KEY = "examsprint_ai_settings_v1";
const WALLET_KEY = "examsprint_wallet_v1";

export interface LocalWalletState {
  credits: number;
  redeemed: string[];
}

const DEFAULT_WALLET: LocalWalletState = {
  credits: 2,
  redeemed: [],
};

const LOCAL_REDEEM_CODES = new Map<string, number>([["DEMO2026", 5]]);

const DEFAULT_SETTINGS: ApiSettings = {
  apiKey: "",
  baseUrl: "https://api.deepseek.com/v1",
  model: "deepseek-chat",
};

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadSavedPacks(): StudyPack[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(PACKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePacks(packs: StudyPack[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(PACKS_KEY, JSON.stringify(packs.slice(0, 20)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAllProgress(): Record<string, StudyProgress> {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function loadPackProgress(packId: string): StudyProgress {
  const all = loadAllProgress();
  const found = all[packId];
  if (!found) return createEmptyProgress();
  return {
    masteredPointIds: Array.isArray(found.masteredPointIds) ? found.masteredPointIds : [],
    answers: found.answers && typeof found.answers === "object" ? found.answers : {},
    wrongQuestionIds: Array.isArray(found.wrongQuestionIds) ? found.wrongQuestionIds : [],
    knownFlashcardIds: Array.isArray(found.knownFlashcardIds) ? found.knownFlashcardIds : [],
  };
}

export function savePackProgress(packId: string, progress: StudyProgress): void {
  if (!isBrowser()) return;
  try {
    const all = loadAllProgress();
    all[packId] = progress;
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota errors
  }
}

export function deletePackData(packId: string): void {
  if (!isBrowser()) return;
  const packs = loadSavedPacks().filter((p) => p.id !== packId);
  savePacks(packs);
  try {
    const all = loadAllProgress();
    delete all[packId];
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage errors
  }
}

export function loadApiSettings(): ApiSettings {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ApiSettings>;
    return {
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
      baseUrl: typeof parsed.baseUrl === "string" && parsed.baseUrl.trim() ? parsed.baseUrl : DEFAULT_SETTINGS.baseUrl,
      model: typeof parsed.model === "string" && parsed.model.trim() ? parsed.model : DEFAULT_SETTINGS.model,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveApiSettings(settings: ApiSettings): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function clearApiSettings(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(SETTINGS_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadLocalWallet(): LocalWalletState {
  if (!isBrowser()) return DEFAULT_WALLET;
  try {
    const raw = window.localStorage.getItem(WALLET_KEY);
    if (!raw) return DEFAULT_WALLET;
    const parsed = JSON.parse(raw) as Partial<LocalWalletState>;
    const credits =
      typeof parsed.credits === "number" && Number.isFinite(parsed.credits) && parsed.credits >= 0
        ? Math.floor(parsed.credits)
        : DEFAULT_WALLET.credits;
    const redeemed = Array.isArray(parsed.redeemed)
      ? parsed.redeemed.filter((c): c is string => typeof c === "string").map((c) => c.toUpperCase())
      : [];
    return { credits, redeemed };
  } catch {
    return DEFAULT_WALLET;
  }
}

function saveLocalWallet(wallet: LocalWalletState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
  } catch {
    // Ignore storage errors
  }
}

export function redeemLocalCode(
  rawCode: string
):
  | { ok: true; added: number; credits: number }
  | { ok: false; error: string } {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { ok: false, error: "请输入兑换码" };
  }

  const added = LOCAL_REDEEM_CODES.get(code);
  if (!added) {
    return { ok: false, error: "兑换码无效，静态演示版可输入体验码 DEMO2026" };
  }

  const wallet = loadLocalWallet();
  if (wallet.redeemed.includes(code)) {
    return { ok: false, error: "该兑换码已在当前浏览器兑换过，不能重复使用" };
  }

  const next: LocalWalletState = {
    credits: wallet.credits + added,
    redeemed: [...wallet.redeemed, code],
  };
  saveLocalWallet(next);
  return { ok: true, added, credits: next.credits };
}
