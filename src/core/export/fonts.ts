import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * 随包字体：图表的拉丁文字由它们渲染，字宽度量表也由它们生成（见 assets/fonts/SOURCES.md）。
 * 光栅化时交给 resvg 加载，渲染与度量同源。
 */

const fontDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../assets/fonts/src');

const FONT_FILES = [
  'inter-400.ttf',
  'inter-700.ttf',
  'caveat-400.ttf',
  'caveat-700.ttf',
  'permanent-marker-400.ttf',
  'source-serif-4-400.ttf',
  'source-serif-4-700.ttf',
];

/** 随包字体文件路径；缺失的跳过（安装不完整时退回系统字体）。 */
export function bundledFontFiles(): string[] {
  return FONT_FILES.map((name) => join(fontDir, name)).filter((path) => existsSync(path));
}

/** 字形缺失时的兜底家族：随包字体恒定可用。 */
export const DEFAULT_FONT_FAMILY = 'Inter';
