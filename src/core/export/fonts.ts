import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FONT_SUBSETS } from '../theme/font-subset.js';
import { AppError } from '../errors.js';

/**
 * 随包字体：图表的拉丁文字由它们渲染，字宽度量表也由它们生成（见 assets/fonts/SOURCES.md）。
 * 光栅化时交给 resvg 加载，渲染与度量同源。
 *
 * 两套字体各司其职：
 * - `src/` 完整字体交给 resvg 光栅化 —— 带字形提示（hinting），小字号的边缘更利落；
 * - `subset/` 子集只用于 SVG 内嵌（@font-face）—— 完整字体 base64 后有 2MB，子集小一个量级。
 *   子集由写表器重建，会丢掉 hinting，因此不参与光栅化。
 */

const assetsDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../assets/fonts');
const subsetDir = join(assetsDir, 'subset');
const sourceDir = join(assetsDir, 'src');

const FONT_FILES = [
  'inter-400.ttf',
  'inter-700.ttf',
  'caveat-400.ttf',
  'caveat-700.ttf',
  'permanent-marker-400.ttf',
  'source-serif-4-400.ttf',
  'source-serif-4-700.ttf',
];

/** 光栅化用的随包字体文件路径；完整字体缺失时退回子集，都没有则跳过（退回系统字体）。 */
export function rasterFontFiles(): string[] {
  const sources = FONT_FILES.map((name) => join(sourceDir, name)).filter((path) => existsSync(path));
  if (sources.length > 0) return sources;
  return FONT_FILES.map((name) => join(subsetDir, name)).filter((path) => existsSync(path));
}

/** 字形缺失时的兜底家族：随包字体恒定可用。 */
export const DEFAULT_FONT_FAMILY = 'Inter';

/** 字体容器的格式：sfnt 版本号决定是 TrueType 还是 CFF。 */
function fontFormat(font: Buffer): string {
  const tag = font.subarray(0, 4).toString('latin1');
  if (tag === 'OTTO') return 'opentype';
  if (tag === 'wOFF') return 'woff';
  if (tag === 'wOF2') return 'woff2';
  return 'truetype';
}

/**
 * SVG 内嵌字体的 @font-face 定义。
 *
 * 字体栈首项仍是被内嵌的家族时才生成 —— 用户覆盖了字体栈，内嵌就失去意义。
 * 生成的 SVG 因此不依赖阅读者机器上是否装了这些字体。
 */
export function fontFaceCss(fontId: string, latinStack: string): string {
  const entry = FONT_SUBSETS[fontId];
  if (!entry) return '';
  const first = latinStack.split(',')[0]?.trim().replace(/^["']|["']$/g, '');
  if (!first || first !== entry.family) return '';

  const faces: string[] = [];
  for (const [weight, fileName] of [
    ['400', entry.regular],
    ['700', entry.bold],
  ] as [string, string | undefined][]) {
    if (!fileName) continue;
    const path = join(subsetDir, fileName);
    if (!existsSync(path)) {
      throw new AppError(
        'MISSING_FONT_SUBSET',
        `内嵌字体子集缺失：${fileName}`,
        '跑 npx tsx scripts/generate-font-subset.ts 生成子集。',
      );
    }
    const font = readFileSync(path);
    const base64 = font.toString('base64');
    faces.push(
      `@font-face{font-family:'${entry.family}';font-weight:${weight};font-style:normal;src:url(data:font/${fontFormat(font)};base64,${base64}) format('${fontFormat(font)}')}`,
    );
  }
  return faces.length === 0 ? '' : `<style>${faces.join('')}</style>`;
}
