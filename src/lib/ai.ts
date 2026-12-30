import type {
  Difficulty,
  Flashcard,
  KeyPoint,
  Question,
  QuestionType,
  StudyPack,
} from "@/types/study-pack";

interface GenerateWithAIParams {
  text: string;
  title: string;
  courseTag: string;
  sourceFileName: string;
  sourceCharCount: number;
  pageCount?: number;
  truncated?: boolean;
  difficulty: Difficulty;
  questionCount: number;
  apiKey: string;
  baseUrl: string;
  model: string;
}

function stripOptionPrefix(opt: string): string {
  return opt.replace(/^[A-Da-d][\.\、\)\s：:]+\s*/, "").trim();
}

function extractJsonObject(raw: string): string {
  let cleaned = raw.trim();
  // Strip markdown code fences if present
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

function normalizeImportance(val: unknown): 1 | 2 | 3 {
  const num = Number(val);
  if (num >= 3) return 3;
  if (num === 2) return 2;
  return 1;
}

function normalizeQuestionType(val: unknown): QuestionType {
  if (val === "true_false" || val === "short_answer" || val === "single") {
    return val;
  }
  return "single";
}

function sanitizePack(
  parsed: Record<string, unknown>,
  params: GenerateWithAIParams
): StudyPack {
  const title =
    typeof parsed.title === "string" && parsed.title.trim()
      ? parsed.title.trim()
      : params.title;

  const summary =
    typeof parsed.summary === "string" && parsed.summary.trim()
      ? parsed.summary.trim()
      : `已根据「${params.sourceFileName}」提炼核心考点、模拟测验与速背闪卡。`;

  const rawPoints = Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [];
  const keyPoints: KeyPoint[] = rawPoints
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item, idx) => ({
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `kp-${idx + 1}`,
      chapter:
        typeof item.chapter === "string" && item.chapter.trim()
          ? item.chapter.trim()
          : `核心考点 ${idx + 1}`,
      title:
        typeof item.title === "string" && item.title.trim()
          ? item.title.trim()
          : `考点 ${idx + 1}`,
      importance: normalizeImportance(item.importance),
      explanation:
        typeof item.explanation === "string" && item.explanation.trim()
          ? item.explanation.trim()
          : "请结合原课件复习该知识点。",
      pitfall:
        typeof item.pitfall === "string" && item.pitfall.trim()
          ? item.pitfall.trim()
          : "注意区分相似概念与适用条件。",
      mnemonic:
        typeof item.mnemonic === "string" && item.mnemonic.trim()
          ? item.mnemonic.trim()
          : "抓关键词 + 逻辑顺序记忆。",
    }));

  const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
  const questions: Question[] = rawQuestions
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item, idx) => {
      const type = normalizeQuestionType(item.type);
      const difficulty: Difficulty = item.difficulty === "hard" ? "hard" : "basic";
      const relatedPointTitle =
        typeof item.relatedPointTitle === "string" && item.relatedPointTitle.trim()
          ? item.relatedPointTitle.trim()
          : keyPoints[0]?.title || "综合考点";
      const question =
        typeof item.question === "string" && item.question.trim()
          ? item.question.trim()
          : `关于「${relatedPointTitle}」的复习测验题`;
      const explanation =
        typeof item.explanation === "string" && item.explanation.trim()
          ? item.explanation.trim()
          : "请对照课件核心定义理解本题。";

      if (type === "single") {
        const rawOpts = Array.isArray(item.options)
          ? item.options.map((o) => stripOptionPrefix(String(o))).filter(Boolean)
          : [];
        while (rawOpts.length < 4) {
          rawOpts.push(`干扰选项 ${rawOpts.length + 1}`);
        }
        const trimmedOpts = rawOpts.slice(0, 4);

        let ans = String(item.answer || "A").trim().toUpperCase();
        if (!["A", "B", "C", "D"].includes(ans)) {
          const letterMatch = ans.match(/[ABCD]/);
          ans = letterMatch ? letterMatch[0] : "A";
        }

        return {
          id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `q-${idx + 1}`,
          type,
          difficulty,
          relatedPointTitle,
          question,
          options: trimmedOpts,
          answer: ans,
          explanation,
        };
      }

      if (type === "true_false") {
        const rawAns = String(item.answer ?? "true").trim().toLowerCase();
        const isTrue =
          rawAns === "true" ||
          rawAns === "t" ||
          rawAns === "1" ||
          rawAns === "正确" ||
          rawAns === "对" ||
          rawAns === "√";
        return {
          id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `q-${idx + 1}`,
          type,
          difficulty,
          relatedPointTitle,
          question,
          answer: isTrue ? "true" : "false",
          explanation,
        };
      }

      const scoringPoints = Array.isArray(item.scoringPoints)
        ? item.scoringPoints.map((s) => String(s).trim()).filter(Boolean)
        : undefined;

      return {
        id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `q-${idx + 1}`,
        type: "short_answer",
        difficulty,
        relatedPointTitle,
        question,
        answer:
          typeof item.answer === "string" && item.answer.trim()
            ? item.answer.trim()
            : explanation,
        scoringPoints,
        explanation,
      };
    });

  const rawCards = Array.isArray(parsed.flashcards) ? parsed.flashcards : [];
  const flashcards: Flashcard[] = rawCards
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item, idx) => ({
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `fc-${idx + 1}`,
      front:
        typeof item.front === "string" && item.front.trim()
          ? item.front.trim()
          : `核心问题 ${idx + 1}`,
      back:
        typeof item.back === "string" && item.back.trim()
          ? item.back.trim()
          : "请复习对应核心考点。",
      tag:
        typeof item.tag === "string" && item.tag.trim()
          ? item.tag.trim()
          : params.courseTag || "考点",
      importance: normalizeImportance(item.importance),
    }));

  if (keyPoints.length === 0 || questions.length === 0) {
    throw new Error("模型返回的复习包内容不完整，请重试或切换其他模型。");
  }

  return {
    id: `pack-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    courseTag: params.courseTag || "综合复习",
    createdAt: new Date().toISOString(),
    sourceFileName: params.sourceFileName,
    sourceCharCount: params.sourceCharCount,
    pageCount: params.pageCount,
    truncated: params.truncated,
    mode: "ai",
    summary,
    keyPoints,
    questions,
    flashcards: flashcards.length > 0 ? flashcards : keyPoints.map((kp, i) => ({
      id: `fc-${i + 1}`,
      front: kp.title,
      back: kp.explanation,
      tag: kp.chapter,
      importance: kp.importance,
    })),
  };
}

export async function generateStudyPackWithAI(
  params: GenerateWithAIParams
): Promise<StudyPack> {
  const singleCount = Math.max(4, Math.round(params.questionCount * 0.5));
  const tfCount = Math.max(2, Math.round(params.questionCount * 0.25));
  const shortCount = Math.max(1, params.questionCount - singleCount - tfCount);

  const difficultyGuide =
    params.difficulty === "hard"
      ? "偏冲刺高分：题目多考查概念辨析、综合应用、边界条件、易混淆陷阱与压轴简答。"
      : "偏基础过线：题目聚焦核心定义、高频公式/流程、老师最常考的基础辨析与必背简答。";

  const systemPrompt = `你是一位经验丰富的大学期末考试辅导名师。你的任务是根据用户提供的课程课件/笔记内容，生成一套结构严谨、直击考点的「期末刷题通关包」。

要求：
1. 必须**严格只输出合法 JSON 对象**，不要输出任何 Markdown 解释文字。
2. 所有内容严格忠实于用户提供的课件材料（允许补充必要的标准学术解释，但不得跑题编造无关学科内容）。
3. 风格简洁、好背、抓重点，像学霸整理的考前救命笔记。
4. JSON 结构必须完全符合如下 schema：
{
  "title": "课程/章节标题 · 期末通关包",
  "summary": "100字以内考前复习策略与重点脉络总结",
  "keyPoints": [
    {
      "id": "kp-1",
      "chapter": "所属章节或主题",
      "title": "考点名称（简短有力）",
      "importance": 3,
      "explanation": "通俗清晰的考点精讲（100-180字）",
      "pitfall": "最容易丢分的坑/概念辨析",
      "mnemonic": "一句好背的速记口诀或核心公式"
    }
  ],
  "questions": [
    {
      "id": "q-1",
      "type": "single",
      "difficulty": "basic",
      "relatedPointTitle": "对应考点标题",
      "question": "题干",
      "options": ["选项1（不要带A./B.前缀）", "选项2", "选项3", "选项4"],
      "answer": "B",
      "explanation": "清晰解析"
    },
    {
      "id": "q-2",
      "type": "true_false",
      "difficulty": "basic",
      "relatedPointTitle": "对应考点标题",
      "question": "判断题题干",
      "answer": "false",
      "explanation": "清晰解析"
    },
    {
      "id": "q-3",
      "type": "short_answer",
      "difficulty": "hard",
      "relatedPointTitle": "对应考点标题",
      "question": "简答题题干",
      "answer": "完整参考答案",
      "scoringPoints": ["踩分点1", "踩分点2", "踩分点3"],
      "explanation": "答题思路点拨"
    }
  ],
  "flashcards": [
    {
      "id": "fc-1",
      "front": "简短提问（适合快速自测）",
      "back": "精炼背诵答案（支持换行）",
      "tag": "章节短标签",
      "importance": 3
    }
  ]
}

数量要求：
- keyPoints：6 到 10 个核心考点，按章节/重要度排列，importance 为 1、2 或 3。
- questions：严格生成 ${params.questionCount} 道题，其中 single（单选题）${singleCount} 道、true_false（判断题）${tfCount} 道、short_answer（简答题）${shortCount} 道。
  - single 的 options 严格为 4 项，不要带 "A. " / "B. " 等字母前缀！answer 只能是 "A" | "B" | "C" | "D"。
  - true_false 的 answer 只能是 "true" 或 "false"。
- flashcards：8 到 10 张高质量问答速背卡。
- 难度要求：${difficultyGuide}`;

  const userPrompt = `课程标签：${params.courseTag || "未指定"}
课件标题：${params.title}
目标难度：${params.difficulty === "hard" ? "冲刺高分" : "基础过线"}
以下是课件提取的原文：
"""
${params.text}
"""`;

  const endpoint = `${params.baseUrl.replace(/\/+$/, "")}/chat/completions`;

  async function callModel(useJsonMode: boolean): Promise<Response> {
    const body: Record<string, unknown> = {
      model: params.model,
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    };
    if (useJsonMode) {
      body.response_format = { type: "json_object" };
    }

    try {
      return await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${params.apiKey}`,
        },
        body: JSON.stringify(body),
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : "";
      throw new Error(
        `无法直连 AI 接口${detail ? `（${detail}）` : ""}。请检查网络或确认该接口支持浏览器跨域（CORS）请求（推荐 DeepSeek / 硅基流动 / OpenAI）。`
      );
    }
  }

  let res = await callModel(true);
  if (!res.ok && res.status === 400) {
    const errText = await res.text();
    if (/response_format/i.test(errText)) {
      res = await callModel(false);
    } else {
      throw new Error(`AI 接口请求失败（400）：${errText.slice(0, 200)}`);
    }
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`AI 接口请求失败（${res.status}）：${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("AI 接口未返回有效文本内容，请检查模型配置后重试。");
  }

  const jsonStr = extractJsonObject(content);
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(jsonStr) as Record<string, unknown>;
  } catch {
    throw new Error("模型输出未能解析为合法 JSON，请重试或换用 DeepSeek / GPT 等更稳定的模型。");
  }

  return sanitizePack(parsed, params);
}
