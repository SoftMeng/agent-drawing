import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { rasterFontFiles, DEFAULT_FONT_FAMILY } from './fonts.js';
import { embedTextChunk } from './png.js';

export interface RasterOptions {
  /** 目标宽度（px）。缺省按 SVG 原始尺寸。 */
  width?: number;
  fontDirs?: string[];
  background?: string;
  /** 内嵌到 PNG 的文本载荷（如结构化图表数据）：图片因此同时是源文件 */
  embed?: { key: string; text: string };
}

export interface ExportResult {
  path: string;
  format: 'png' | 'svg';
  bytes: number;
}

/**
 * SVG → PNG 光栅化。
 * @resvg/resvg-js 是可选依赖，动态载入：未安装时给出可执行的错误提示，而不是崩溃。
 */
export async function rasterize(svg: string, options: RasterOptions = {}): Promise<Buffer> {
  let Resvg: typeof import('@resvg/resvg-js').Resvg;
  try {
    ({ Resvg } = await import('@resvg/resvg-js'));
  } catch {
    throw new Error(
      'PNG 导出需要 @resvg/resvg-js，当前环境未安装。请执行 `npm i @resvg/resvg-js`，或改用 --format svg 输出矢量图。',
    );
  }

  const resvg = new Resvg(svg, {
    font: {
      loadSystemFonts: true,
      defaultFontFamily: DEFAULT_FONT_FAMILY,
      fontFiles: rasterFontFiles(),
      fontDirs: options.fontDirs,
    },
    fitTo: options.width ? { mode: 'width', value: options.width } : { mode: 'original' },
    background: options.background,
  });

  return resvg.render().asPng();
}

export async function writeOutput(
  svg: string,
  filePath: string,
  options: RasterOptions = {},
): Promise<ExportResult> {
  const target = resolve(filePath);
  await mkdir(dirname(target), { recursive: true });

  if (target.toLowerCase().endsWith('.svg')) {
    const payload = Buffer.from(svg, 'utf8');
    await writeFile(target, payload);
    return { path: target, format: 'svg', bytes: payload.byteLength };
  }

  if (target.toLowerCase().endsWith('.png')) {
    let payload = await rasterize(svg, options);
    if (options.embed) {
      payload = embedTextChunk(payload, options.embed.key, options.embed.text);
    }
    await writeFile(target, payload);
    return { path: target, format: 'png', bytes: payload.byteLength };
  }

  throw new Error(`不支持的输出扩展名：${filePath}（仅支持 .png 与 .svg）`);
}
