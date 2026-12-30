import JSZip from "jszip";

export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export interface ParsedCourseware {
  text: string;
  pageCount?: number;
  sourceFileName: string;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10))
    )
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function extractTextFromDrawingXml(xml: string): string {
  const paragraphs: string[] = [];
  const pMatches = xml.match(/<a:p(?:\s[^>]*)?>[\s\S]*?<\/a:p>/g);

  if (pMatches && pMatches.length > 0) {
    for (const pXml of pMatches) {
      const tMatches = pXml.match(/<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>/g);
      if (!tMatches) continue;
      const line = tMatches
        .map((node) => {
          const inner = node.replace(/^<a:t(?:\s[^>]*)?>/, "").replace(/<\/a:t>$/, "");
          return decodeXmlEntities(inner);
        })
        .join("")
        .replace(/\s+/g, " ")
        .trim();
      if (line) {
        paragraphs.push(line);
      }
    }
  } else {
    const tMatches = xml.match(/<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>/g);
    if (tMatches) {
      const joined = tMatches
        .map((node) => {
          const inner = node.replace(/^<a:t(?:\s[^>]*)?>/, "").replace(/<\/a:t>$/, "");
          return decodeXmlEntities(inner);
        })
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (joined) paragraphs.push(joined);
    }
  }

  return paragraphs.join("\n");
}

async function parsePptx(buffer: ArrayBuffer, fileName: string): Promise<ParsedCourseware> {
  const zip = await JSZip.loadAsync(new Uint8Array(buffer));

  const slideEntries: { num: number; path: string }[] = [];
  zip.forEach((relativePath) => {
    const match = relativePath.match(/^ppt\/slides\/slide(\d+)\.xml$/i);
    if (match) {
      slideEntries.push({ num: Number(match[1]), path: relativePath });
    }
  });

  if (slideEntries.length === 0) {
    throw new Error("未在该 PPTX 文件中找到可解析的幻灯片页面，请确认文件未损坏或导出为 PDF/TXT 重试。");
  }

  slideEntries.sort((a, b) => a.num - b.num);

  const pageBlocks: string[] = [];
  for (const slide of slideEntries) {
    const slideXml = await zip.file(slide.path)?.async("string");
    const slideText = slideXml ? extractTextFromDrawingXml(slideXml) : "";

    const notesPath = `ppt/notesSlides/notesSlide${slide.num}.xml`;
    const notesXml = await zip.file(notesPath)?.async("string");
    const notesText = notesXml ? extractTextFromDrawingXml(notesXml) : "";

    const combined = [slideText, notesText ? `[备注] ${notesText}` : ""]
      .filter(Boolean)
      .join("\n")
      .trim();

    if (combined) {
      pageBlocks.push(`【第 ${slide.num} 页】\n${combined}`);
    }
  }

  const fullText = pageBlocks.join("\n\n").trim();
  if (fullText.length < 30) {
    throw new Error(
      "该 PPTX 提取到的文字过少（可能是纯图片课件）。建议将讲义文字复制粘贴到「粘贴笔记/大纲」中再生成。"
    );
  }

  return {
    text: fullText,
    pageCount: slideEntries.length,
    sourceFileName: fileName,
  };
}

async function parsePdf(buffer: ArrayBuffer, fileName: string): Promise<ParsedCourseware> {
  let result: { totalPages: number; text: string[] };
  try {
    const { extractText } = await import("unpdf");
    result = await extractText(new Uint8Array(buffer), { mergePages: false });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    throw new Error(
      `PDF 解析失败${message ? `（${message}）` : ""}。若文件有加密或特殊字体，建议复制文字使用「粘贴笔记/大纲」模式。`
    );
  }

  const pages = Array.isArray(result.text) ? result.text : [];
  const blocks: string[] = [];

  pages.forEach((pageContent, idx) => {
    const cleaned = (pageContent || "").replace(/[ \t]+/g, " ").trim();
    if (cleaned) {
      blocks.push(`【第 ${idx + 1} 页】\n${cleaned}`);
    }
  });

  const fullText = blocks.join("\n\n").trim();
  if (!fullText || fullText.replace(/\s+/g, "").length < 30) {
    throw new Error(
      "未从该 PDF 中提取到足够文字，这可能是扫描版/纯图片 PDF。暂不支持 OCR，建议改用可复制文字的 PDF/PPTX，或将笔记粘贴到文本框中生成。"
    );
  }

  return {
    text: fullText,
    pageCount: result.totalPages || pages.length,
    sourceFileName: fileName,
  };
}

export async function parseCoursewareFile(file: File): Promise<ParsedCourseware> {
  if (file.size === 0) {
    throw new Error("上传的文件是空的，请重新选择。");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("文件超过 20 MB 限制，请拆分章节或导出纯文本后重试。");
  }

  const fileName = file.name || "courseware";
  const lower = fileName.toLowerCase();

  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    const text = (await file.text()).trim();
    if (text.length < 30) {
      throw new Error("文件内容过短（少于 30 字），请补充更多课件或笔记内容。");
    }
    return {
      text,
      sourceFileName: fileName,
    };
  }

  if (lower.endsWith(".pptx")) {
    const buffer = await file.arrayBuffer();
    return parsePptx(buffer, fileName);
  }

  if (lower.endsWith(".pdf")) {
    const buffer = await file.arrayBuffer();
    return parsePdf(buffer, fileName);
  }

  if (lower.endsWith(".ppt")) {
    throw new Error("暂不支持旧版 .ppt 二进制格式，请用 PowerPoint / WPS 另存为 .pptx 或导出 .pdf 后再上传。");
  }

  throw new Error("仅支持 .pptx、.pdf、.txt、.md 格式的文件。");
}

export function prepareTextForAI(
  rawText: string,
  maxChars = 28000
): { text: string; truncated: boolean } {
  const normalized = rawText
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (normalized.length <= maxChars) {
    return { text: normalized, truncated: false };
  }

  const marker = "\n\n[...中间部分因篇幅较长已抽样省略...]\n\n";
  const usable = Math.max(1000, maxChars - marker.length * 2);

  const headLen = Math.floor(usable * 0.45);
  const midLen = Math.floor(usable * 0.25);
  const tailLen = usable - headLen - midLen;

  const head = normalized.slice(0, headLen).trim();
  const midStart = Math.max(headLen, Math.floor((normalized.length - midLen) / 2));
  const mid = normalized.slice(midStart, midStart + midLen).trim();
  const tail = normalized.slice(normalized.length - tailLen).trim();

  return {
    text: `${head}${marker}${mid}${marker}${tail}`,
    truncated: true,
  };
}
