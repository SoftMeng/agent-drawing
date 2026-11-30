/**
 * 字宽度量：用脚本感知的经验宽度表估算文本宽度（单位：em）。
 * 不引入字体解析库 —— 图表标签长度有限，±5% 的精度足够，避免为一个度量问题背上 opentype/fontkit。
 */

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
  if (code >= 0x31c0 && code <= 0x31ef) return true; // 中日韩笔画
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

/** 单字符宽度（em 比例） */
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

/** 文本宽度（em 比例，不含字号） */
export function measureEm(text: string): number {
  let total = 0;
  for (const ch of text) total += charWidth(ch);
  return total;
}

/** 文本宽度（像素） */
export function measureText(text: string, fontSize: number): number {
  return measureEm(text) * fontSize;
}
