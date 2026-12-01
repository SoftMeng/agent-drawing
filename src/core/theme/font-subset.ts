/**
 * 字体内嵌清单：主题字体 id → 家族名与子集文件。
 * 由 `scripts/generate-font-subset.ts` 生成，随代码提交。
 */

export interface FontSubsetEntry {
  /** 与 SVG 里 font-family 栈首项一致的名字 */
  family: string;
  /** 常规字重子集 */
  regular: string;
  /** 粗体子集；缺省表示该字体没有粗体 */
  bold?: string;
}

export const FONT_SUBSETS: Record<string, FontSubsetEntry> = {
  clean: { family: 'Inter', regular: 'inter-400.ttf', bold: 'inter-700.ttf' },
  sketch: { family: 'Caveat', regular: 'caveat-400.ttf', bold: 'caveat-700.ttf' },
  marker: { family: 'Permanent Marker', regular: 'permanent-marker-400.ttf' },
  serif: { family: 'Source Serif 4', regular: 'source-serif-4-400.ttf', bold: 'source-serif-4-700.ttf' },
};
