import { isCjk } from './metrics.js';

export interface TextRun {
  text: string;
  cjk: boolean;
}

export interface TextBlockOptions {
  lines: string[];
  x: number;
  /** 首行基线 y（不是顶边） */
  y: number;
  fontSize: number;
  fontFamily: string;
  fontFamilyCjk: string;
  fill: string;
  anchor?: 'start' | 'middle' | 'end';
  lineHeight?: number;
  weight?: number;
  opacity?: number;
  /** 底色描边（同色系描边垫底），标签压在线条上仍读得清 */
  halo?: string;
}

export function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** 按脚本切分文本段，供拉丁 / CJK 分别指定字体。 */
export function splitRuns(text: string): TextRun[] {
  const runs: TextRun[] = [];
  for (const ch of text) {
    const cjk = isCjk(ch);
    const last = runs[runs.length - 1];
    if (last && last.cjk === cjk) last.text += ch;
    else runs.push({ text: ch, cjk });
  }
  return runs;
}

/**
 * 渲染文本块。
 * 每行一个 <text>，行内按脚本切 <tspan> 并各自指定 font-family。
 * 不使用 foreignObject —— headless 光栅化器（resvg）不支持它。
 */
export function renderTextBlock(options: TextBlockOptions): string {
  const {
    lines,
    x,
    y,
    fontSize,
    fontFamily,
    fontFamilyCjk,
    fill,
    anchor = 'middle',
    lineHeight = 1.3,
    weight,
    opacity,
    halo,
  } = options;

  const attrs = [
    `x="${round(x)}"`,
    `font-size="${round(fontSize)}"`,
    `fill="${fill}"`,
    `text-anchor="${anchor}"`,
  ];
  if (weight !== undefined) attrs.push(`font-weight="${weight}"`);
  if (opacity !== undefined) attrs.push(`opacity="${round(opacity)}"`);
  if (halo) {
    // paint-order 让描边垫在填充下面，resvg 支持
    attrs.push(`stroke="${halo}"`, 'stroke-width="4"', 'stroke-linejoin="round"', 'paint-order="stroke"');
  }

  return lines
    .map((line, index) => {
      const baseline = y + index * fontSize * lineHeight;
      const runs = splitRuns(line);
      const content = runs
        .map((run) => {
          const family = run.cjk ? fontFamilyCjk : fontFamily;
          return `<tspan font-family="${escapeAttr(family)}">${escapeXml(run.text)}</tspan>`;
        })
        .join('');
      return `<text ${attrs.join(' ')} y="${round(baseline)}">${content}</text>`;
    })
    .join('');
}

export function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

export function round(value: number): number {
  return Math.round(value * 100) / 100;
}
