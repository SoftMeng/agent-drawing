import type { FontPair } from '../types.js';

/**
 * 字体栈以「拉丁 / CJK」分列。
 * 拉丁首位是随包字体（assets/fonts/），度量表由它生成，渲染与度量同源；
 * 其余名字留作浏览器端与系统环境的兜底。中文走系统字体，全角 1em，度量天然精确。
 */
export const FONT_PAIRS: FontPair[] = [
  {
    id: 'clean',
    name: 'Clean Sans',
    latin: '"Inter","SF Pro Text","Helvetica Neue","Helvetica","Arial","Segoe UI",sans-serif',
    cjk: '"PingFang SC","Hiragino Sans GB","Heiti SC","Microsoft YaHei","Noto Sans SC","Source Han Sans SC","WenQuanYi Micro Hei",sans-serif',
  },
  {
    id: 'sketch',
    name: 'Hand Drawn',
    latin: '"Caveat","Bradley Hand","Segoe Print","Ink Free","Comic Sans MS","Chalkboard SE","Marker Felt",cursive',
    cjk: '"HanziPen SC","Xingkai SC","Kaiti SC","STKaiti","KaiTi","Yuanti SC","Hannotate SC","Hiragino Sans GB","PingFang SC",sans-serif',
  },
  {
    id: 'marker',
    name: 'Bold Marker',
    latin: '"Permanent Marker","Marker Felt","Chalkboard SE","Comic Sans MS","Arial Black","Helvetica Neue",sans-serif',
    cjk: '"HanziPen SC","Yuanti SC","Hannotate SC","Hiragino Sans GB","PingFang SC",sans-serif',
  },
  {
    id: 'serif',
    name: 'Editorial Serif',
    latin: '"Source Serif 4","Georgia","Charter","Iowan Old Style","Times New Roman",serif',
    cjk: '"Songti SC","STSong","SimSun","Source Han Serif SC","Noto Serif SC",serif',
  },
];

export const DEFAULT_FONT_ID = 'clean';

export function findFont(id: string): FontPair | undefined {
  return FONT_PAIRS.find((f) => f.id === id);
}

export function resolveFont(id: string): FontPair {
  const font = findFont(id);
  if (!font) {
    throw new Error(`Unknown font: ${id}. Available: ${FONT_PAIRS.map((f) => f.id).join(', ')}`);
  }
  return font;
}
