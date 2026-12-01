import type { Command } from 'commander';
import type { DrawOptions } from '../core/draw.js';
import type { TextBehavior } from '../core/types.js';
import type { HeightClass, LayoutSpec, SizeClass } from '../core/layout/types.js';
import { DENSITIES, DIRECTIONS, HEIGHT_CLASSES, SIZE_CLASSES } from '../core/layout/vocabulary.js';
import { DIAGRAM_TYPES, type DiagramType } from '../core/charts/registry.js';
import { resolveDiagramType } from '../core/render-options.js';

const TYPE_LIST = DIAGRAM_TYPES.join(' / ');

/** 渲染相关选项。CLI 与 MCP 共用同一套语义。 */
export function addRenderOptions(command: Command): Command {
  return command
    .option('-t, --type <type>', `强制图表类型：${TYPE_LIST}`)
    .option('--theme <id>', '主题：clean/napkin/marker/editorial')
    .option('--palette <index>', '配色索引 0-4', parseIntStrict)
    .option('--width <px>', '画布宽度', parseIntStrict)
    .option('--height <px>', '画布高度', parseIntStrict)
    .option('--font-family <stack>', '覆盖拉丁字体栈')
    .option('--font-cjk-family <stack>', '覆盖 CJK 字体栈')
    .option('--font-dir <dir>', '额外字体目录，可重复')
    .option('--text-behavior <mode>', '文本溢出策略：truncate/shrink/wrap')
    .option('--seed <n>', '随机种子，决定手绘抖动的可复现性', parseIntStrict)
    .option('--no-title', '不绘制标题')
    .option('--density <mode>', `整体疏密：${DENSITIES.join('/')}`)
    .option('--direction <mode>', `主流向：${DIRECTIONS.join('/')}`)
    .option('--emphasis <ids>', '需要突出的条目 id，逗号分隔，可重复', collectList)
    .option('--node-size <spec>', '节点尺寸档位，格式 id=width[,height]，可重复', collectList)
    .option('--png-width <px>', 'PNG 输出宽度（按比例缩放）', parseIntStrict)
    .option('--embed-data', '把结构化图表数据内嵌进 PNG：图片同时是源文件')
    .option('--transparent', '透明底：PNG 与 SVG 都不画背景')
    .option('--border <px>', '内容区额外留白（画布尺寸不变）', parseIntStrict)
    .option('--embed-fonts', 'SVG 内嵌拉丁字体：换台机器打开不掉字');
}

export interface RawRenderOptions {
  type?: string;
  theme?: string;
  palette?: number;
  width?: number;
  height?: number;
  fontFamily?: string;
  fontCjkFamily?: string;
  fontDir?: string[];
  textBehavior?: string;
  seed?: number;
  title?: boolean;
  density?: string;
  direction?: string;
  emphasis?: string[];
  nodeSize?: string[];
  pngWidth?: number;
  embedData?: boolean;
  transparent?: boolean;
  border?: number;
  embedFonts?: boolean;
}

export interface ParsedRenderOptions extends DrawOptions {
  type?: DiagramType;
  fontDirs?: string[];
}

export function parseRenderOptions(raw: RawRenderOptions): ParsedRenderOptions {
  const behavior = raw.textBehavior as TextBehavior | undefined;
  if (behavior && !['truncate', 'shrink', 'wrap'].includes(behavior)) {
    throw new Error(`无效的 --text-behavior：${raw.textBehavior}（可选：truncate / shrink / wrap）`);
  }

  if (raw.type && !resolveDiagramType(raw.type)) {
    throw new Error(`无效的 --type：${raw.type}（可选：${TYPE_LIST}）`);
  }

  return {
    type: resolveDiagramType(raw.type),
    themeId: raw.theme,
    paletteId: raw.palette,
    width: raw.width,
    height: raw.height,
    fontFamily: raw.fontFamily,
    fontFamilyCjk: raw.fontCjkFamily,
    textBehavior: behavior,
    seed: raw.seed,
    showTitle: raw.title,
    fontDirs: raw.fontDir,
    layout: parseLayout(raw),
    pngWidth: raw.pngWidth,
    embedData: raw.embedData,
    transparent: raw.transparent,
    border: raw.border,
    embedFonts: raw.embedFonts,
  };
}

/** 把 CLI 的布局开关翻译成语义词表；缺省返回 undefined，走默认值。 */
export function parseLayout(raw: RawRenderOptions): LayoutSpec | undefined {
  const layout: LayoutSpec = {};

  if (raw.density) {
    assertOneOf(raw.density, DENSITIES, '--density');
    layout.density = raw.density as LayoutSpec['density'];
  }

  if (raw.direction) {
    assertOneOf(raw.direction, DIRECTIONS, '--direction');
    layout.direction = raw.direction as LayoutSpec['direction'];
  }

  const emphasis = (raw.emphasis ?? []).flatMap((value) => splitList(value));
  if (emphasis.length > 0) layout.emphasis = emphasis;

  const nodeSizes = (raw.nodeSize ?? []).map(parseNodeSize);
  if (nodeSizes.length > 0) layout.nodeSizes = nodeSizes;

  return Object.keys(layout).length > 0 ? layout : undefined;
}

function parseNodeSize(spec: string): { id: string; width?: SizeClass; height?: HeightClass } {
  const [id, value] = spec.split('=');
  if (!id || !value) {
    throw new Error(`无效的 --node-size：${spec}（格式 id=width[,height]）`);
  }
  const [width = '', height] = splitList(value);
  if (!width) {
    throw new Error(`无效的 --node-size：${spec}（格式 id=width[,height]）`);
  }
  assertOneOf(width, SIZE_CLASSES, '--node-size 的 width');
  if (height) assertOneOf(height, HEIGHT_CLASSES, '--node-size 的 height');
  return {
    id: id.trim(),
    width: width as SizeClass,
    height: height as HeightClass | undefined,
  };
}

function assertOneOf(value: string, allowed: readonly string[], label: string): void {
  if (!allowed.includes(value)) {
    throw new Error(`无效的 ${label}：${value}（可选：${allowed.join(' / ')}）`);
  }
}

function splitList(value: string): string[] {
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

function parseIntStrict(value: string): number {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    throw new Error(`需要整数，收到：${value}`);
  }
  return parsed;
}

/** commander 的可重复选项：每次出现都追加到数组。 */
function collectList(value: string, previous: string[] = []): string[] {
  return [...previous, value];
}
