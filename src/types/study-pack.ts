export type QuestionType = "single" | "true_false" | "short_answer";
export type Difficulty = "basic" | "hard";

export interface KeyPoint {
  id: string;
  chapter: string;
  title: string;
  importance: 1 | 2 | 3;
  explanation: string;
  pitfall: string;
  mnemonic: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  difficulty: Difficulty;
  relatedPointTitle: string;
  question: string;
  options?: string[];
  /**
   * - single: "A" | "B" | "C" | "D" (matches options[0..3])
   * - true_false: "true" | "false"
   * - short_answer: reference answer text
   */
  answer: string;
  scoringPoints?: string[];
  explanation: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  tag: string;
  importance: 1 | 2 | 3;
}

export interface StudyPack {
  id: string;
  title: string;
  courseTag: string;
  createdAt: string;
  sourceFileName: string;
  sourceCharCount: number;
  pageCount?: number;
  truncated?: boolean;
  mode: "ai" | "demo";
  summary: string;
  keyPoints: KeyPoint[];
  questions: Question[];
  flashcards: Flashcard[];
}

export interface AnswerRecord {
  selected: string;
  isCorrect: boolean;
}

export interface StudyProgress {
  masteredPointIds: string[];
  answers: Record<string, AnswerRecord>;
  wrongQuestionIds: string[];
  knownFlashcardIds: string[];
}

export interface ApiSettings {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface WalletInfo {
  credits: number;
  hasServerAiKey: boolean;
  buyUrl: string;
  demoCodeEnabled: boolean;
}

export function createEmptyProgress(): StudyProgress {
  return {
    masteredPointIds: [],
    answers: {},
    wrongQuestionIds: [],
    knownFlashcardIds: [],
  };
}
