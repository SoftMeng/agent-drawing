import { isCjk, measureEm, type TextMetrics } from './metrics.js';

export interface TextFit {
  lines: string[];
  fontSize: number;
}

export interface FitOptions {
  maxWidth: number;
  fontSize: number;
  minFontSize?: number;
  maxLines?: number;
  behavior?: 'truncate' | 'shrink' | 'wrap';
  lineHeight?: number;
  maxHeight?: number;
  /** 真实字体度量：给了就按渲染出来的宽度排版，没给则用经验表 */
  metrics?: TextMetrics;
}

/** 一段文本的 em 宽度。给了真实度量就用它，否则用经验表。 */
function emWidth(text: string, metrics?: TextMetrics): number {
  return metrics ? metrics.width(text, 1) : measureEm(text);
}

/** 切分为不可再分的排版单元：CJK 单字成组，拉丁按词成组。 */
function tokenize(text: string): { text: string; breakBefore: boolean }[] {
  const tokens: { text: string; breakBefore: boolean }[] = [];
  let pendingSpace = false;

  for (let i = 0; i < text.length; ) {
    const ch = text[i]!;
    if (ch === ' ') {
      pendingSpace = true;
      i++;
      continue;
    }
    if (isCjk(ch)) {
      tokens.push({ text: ch, breakBefore: pendingSpace });
      pendingSpace = false;
      i++;
      continue;
    }
    let j = i;
    while (j < text.length && !isCjk(text[j]!) && text[j] !== ' ') j++;
    tokens.push({ text: text.slice(i, j), breakBefore: pendingSpace });
    pendingSpace = false;
    i = j;
  }
  return tokens;
}

/** 折行。CJK 任意位置可断，拉丁按词断；超长单词强制切分。 */
export function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  maxLines = 99,
  metrics?: TextMetrics,
): string[] {
  if (!text) return [];
  const limit = maxWidth / fontSize;
  const lines: string[] = [];

  for (const paragraph of text.split('\n')) {
    if (!paragraph.trim()) {
      lines.push('');
      continue;
    }
    let line = '';
    let width = 0;

    for (const token of tokenize(paragraph)) {
      const tokenWidth = emWidth(token.text, metrics);
      // 判定是否放得下时把词前空格算进去，否则行宽会悄悄超过 limit
      const next = width + tokenWidth + (token.breakBefore && line !== '' ? 0.27 : 0);

      if (next > limit && line.trim() !== '') {
        lines.push(line.trimEnd());
        if (lines.length >= maxLines) return lines;
        line = token.text;
        width = tokenWidth;
        continue;
      }

      const prefix = token.breakBefore && line !== '' ? ' ' : '';
      if (next > limit && line.trim() === '') {
        // 单个单元本身就超宽：强制按字符切
        for (const ch of token.text) {
          const w = emWidth(ch, metrics);
          if (width + w > limit && line !== '') {
            lines.push(line);
            if (lines.length >= maxLines) return lines;
            line = ch;
            width = w;
          } else {
            line += ch;
            width += w;
          }
        }
        continue;
      }

      line += prefix + token.text;
      width = next;
    }

    lines.push(line.trimEnd());
    if (lines.length >= maxLines) return lines.slice(0, maxLines);
  }
  return lines;
}

/** 截断到指定宽度，末尾补省略号。 */
export function truncateText(
  text: string,
  maxWidth: number,
  fontSize: number,
  metrics?: TextMetrics,
): string {
  const limit = maxWidth / fontSize;
  if (emWidth(text, metrics) <= limit) return text;

  const ellipsisWidth = 1;
  const budget = limit - ellipsisWidth;
  let width = 0;
  let out = '';

  for (const ch of text) {
    const w = emWidth(ch, metrics);
    if (width + w > budget) break;
    out += ch;
    width += w;
  }
  return out.trimEnd() + '…';
}

/**
 * 按可用空间决定最终排版。
 * truncate —— 保持字号，超宽截断；
 * shrink   —— 逐步降字号直到放得下（下限 minFontSize）；
 * wrap     —— 折行，受 maxLines / maxHeight 约束。
 */
export function fitText(text: string, options: FitOptions): TextFit {
  const {
    maxWidth,
    fontSize,
    minFontSize = 11,
    maxLines = 4,
    behavior = 'truncate',
    lineHeight = 1.25,
    maxHeight,
    metrics,
  } = options;

  if (behavior === 'shrink') {
    let size = fontSize;
    let lines = wrapText(text, maxWidth, size, maxLines, metrics);
    while (true) {
      const fitsHeight = maxHeight === undefined || lines.length * size * lineHeight <= maxHeight;
      if (fitsHeight) return { lines, fontSize: size };
      if (size <= minFontSize) return { lines, fontSize: size };
      size = Math.max(minFontSize, size - 1);
      lines = wrapText(text, maxWidth, size, maxLines, metrics);
    }
  }

  if (behavior === 'wrap') {
    const lines = wrapText(text, maxWidth, fontSize, maxLines, metrics);
    if (maxHeight !== undefined) {
      const maxByHeight = Math.max(1, Math.floor(maxHeight / (fontSize * lineHeight)));
      const kept = lines.slice(0, maxByHeight);
      if (kept.length < lines.length) {
        const last = kept[kept.length - 1];
        if (last) kept[kept.length - 1] = truncateText(last, maxWidth, fontSize, metrics);
      }
      return { lines: kept, fontSize };
    }
    return { lines, fontSize };
  }

  return { lines: [truncateText(text, maxWidth, fontSize, metrics)], fontSize };
}
