import type { DiagramData, TextBehavior } from './types.js';
import type { DiagramType } from './charts/registry.js';
import type { RenderOptions } from './render-options.js';
import { extractDiagram } from './ai/extract.js';
import { renderDiagramDetailed } from './render.js';
import type { RepairLog } from './repair.js';
import { writeOutput, type ExportResult } from './export/output.js';
import { embedPayload, EMBED_KEY } from './export/embedded.js';
import { fontFaceCss } from './export/fonts.js';
import { resolveFontPair } from './render-options.js';
import { AppError } from './errors.js';

export interface DrawOptions extends Omit<RenderOptions, 'type'> {
  providerId?: string;
  modelId?: string;
  /** 附加字体目录，供 resvg 加载 */
  fontDirs?: string[];
  /** PNG 输出的目标宽度，缺省按 SVG 原始尺寸 */
  pngWidth?: number;
  /** 把结构化图表数据内嵌进 PNG：图片同时是源文件 */
  embedData?: boolean;
  /** SVG 内嵌拉丁字体：换台机器打开不掉字 */
  embedFonts?: boolean;
}

export interface DrawResult {
  type: DiagramType;
  title: string;
  /** 结构化图表数据，供审计与二次加工 */
  data: DiagramData;
  provider?: string;
  model?: string;
  svg: string;
  files: ExportResult[];
  /** 数据被修复的计数：补了几个 id、裁了几处文本、丢了几个悬空边 */
  repairs: RepairLog;
}

/** 文本 → AI 结构化抽取 → SVG。 */
export async function drawFromText(
  text: string,
  options: DrawOptions & { type?: DiagramType } = {},
): Promise<DrawResult> {
  const extracted = await extractDiagram(text, {
    providerId: options.providerId,
    modelId: options.modelId,
    type: options.type,
  });

  const { svg, repairs } = renderDiagramDetailed(extracted.data, {
    ...options,
    type: extracted.type,
    svgDefs: fontDefs(options),
  });
  return {
    type: extracted.type,
    title: extracted.data.title,
    data: extracted.data,
    provider: extracted.provider,
    model: extracted.model,
    svg,
    files: [],
    repairs,
  };
}

/** 已有结构化数据 → SVG。 */
export function drawFromData(data: DiagramData, options: DrawOptions & { type: DiagramType }): DrawResult {
  const { svg, repairs } = renderDiagramDetailed(data, {
    ...options,
    type: options.type,
    svgDefs: fontDefs(options),
  });
  return { type: options.type, title: data.title, data, svg, files: [], repairs };
}

/** 渲染并落盘。output 缺省时只返回 SVG 字符串。 */
export async function drawToFile(
  result: DrawResult,
  outputPath: string,
  options: DrawOptions = {},
): Promise<DrawResult> {
  if (!outputPath) return result;
  const file = await writeOutput(result.svg, outputPath, {
    width: options.pngWidth,
    fontDirs: options.fontDirs,
    embed: options.embedData ? { key: EMBED_KEY, text: embedPayload(result.type, result.data) } : undefined,
  });
  return { ...result, files: [file] };
}

/** 内嵌字体的 SVG 定义；未开启则为空。 */
function fontDefs(options: DrawOptions): string | undefined {
  if (!options.embedFonts) return undefined;
  const font = resolveFontPair(options);
  return fontFaceCss(font.id, font.latin) || undefined;
}

export function assertText(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new AppError('EMPTY_INPUT', '输入内容为空。', '提供一段描述，或用 --from 传入 JSON 数据文件。');
  }
  return trimmed;
}

export type { TextBehavior };
