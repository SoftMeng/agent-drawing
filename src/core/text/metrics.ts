import { FONT_METRICS } from '../theme/font-metrics.js';

/**
 * 字宽度量。
 *
 * 首选真实字体表（开发期由 `scripts/generate-font-metrics.ts` 从随包字体生成），
 * 表里没有的字符才回退到脚本感知的经验宽度表 —— 经验表只对中文准确，拉丁误差可达 20%。
 */

/** 经验表：按字符类别给宽度（单位 em）。只作未知字体的兜底。 */
const NARROW = new Set([...'ijltfrI.,;:!|\'"`()[]{}·']);
const WIDE = new Set([...'mwMW@%&']);

export function isCjk(ch: string): boolean {
  const code = ch.codePointAt(0) ?? 0;
  if (code >= 0x20000 && code <= 0x3ffff) return true; // 扩展 B+
  if (code >= 0x1100 && code <= 0x11ff) return true; // Hangul Jamo
  if (code >= 0x2e80 && code <= 0x303f) return true; // 部首 + 中日韩标点
  if (code >= 0x3040 && code <= 0x30ff) return true; // 假名
  if (code >= 0x3100 && code <= 0x312f) return true; // 注音
  if (code >= 0x3130 && code <= 0x318f) return true; // Hangul 兼容
  if (code >= 0x31c0 && code <= 0x31ef) return true; // Hangul 笔画
  if (code >= 0x3200 && code <= 0x32ff) return true; // 带圈字符
  if (code >= 0x3400 && code <= 0x4dbf) return true; // 扩展 A
  if (code >= 0x4e00 && code <= 0x9fff) return true; // 基本区
  if (code >= 0xa000 && code <= 0xa4cf) return true; // 彝文
  if (code >= 0xac00 && code <= 0xd7a3) return true; // Hangul 音节
  if (code >= 0xf900 && code <= 0xfaff) return true; // 兼容汉字
  if (code >= 0xfe30 && code <= 0xfe4f) return true; // 兼容形式
  if (code >= 0xff00 && code <= 0xff60) return true; // 全角
  if (code >= 0xffe0 && code <= 0xffe6) return true; // 全角符号
  return false;
}

/** 经验单字符宽度（em）。 */
export function charWidth(ch: string): number {
  if (isCjk(ch)) return 1;
  if (ch === ' ') return 0.27;
  if (NARROW.has(ch)) return 0.3;
  if (WIDE.has(ch)) return 0.85;
  const code = ch.charCodeAt(0);
  if (code >= 48 && code <= 57) return 0.56; // 0-9
  if (code >= 65 && code <= 90) return 0.68; // A-Z
  if (code >= 97 && code <= 122) return 0.53; // a-z
  return 0.55;
}

/** 经验文本宽度（em，不含字号）。 */
export function measureEm(text: string): number {
  let total = 0;
  for (const ch of text) total += charWidth(ch);
  return total;
}

/** 经验文本宽度（px）。未知字体时的兜底。 */
export function measureText(text: string, fontSize: number): number {
  return measureEm(text) * fontSize;
}

/** 文字度量：给出真实渲染宽度。 */
export interface TextMetrics {
  /** 文本宽度（px） */
  width(text: string, fontSize: number): number;
}

const tables = new Map<string, Map<number, number>>();

/** 解析生成物里的宽度表：码位 → em 宽度。 */
function tableOf(fontId: string): Map<number, number> | undefined {
  const cached = tables.get(fontId);
  if (cached) return cached;
  const raw = FONT_METRICS[fontId];
  if (!raw) return undefined;

  const table = new Map<number, number>();
  for (const entry of raw.split(' ')) {
    const [code, width] = entry.split(':');
    table.set(Number(code), Number(width));
  }
  tables.set(fontId, table);
  return table;
}

/**
 * 取某个主题字体的度量。
 * 拉丁字宽来自真实字体；中文按全角 1em（任何中文字体都是全角，精确）。
 */
export function metricsFor(fontId: string): TextMetrics {
  const table = tableOf(fontId);
  if (!table) {
    return { width: (text, fontSize) => measureText(text, fontSize) };
  }

  return {
    width(text, fontSize) {
      let em = 0;
      for (const ch of text) {
        const code = ch.codePointAt(0) ?? 0;
        const exact = isCjk(ch) ? 1 : table.get(code);
        em += exact ?? charWidth(ch);
      }
      return em * fontSize;
    },
  };
}
