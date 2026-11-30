import type { FontPair, Theme, TextBehavior } from './types.js';
import type { LayoutSpec } from './layout/types.js';
import { CHART_CATALOG, DIAGRAM_TYPES, type DiagramType } from './charts/registry.js';
import { DEFAULT_FONT_ID, resolveFont } from './theme/fonts.js';
import { DEFAULT_THEME_ID, resolveTheme } from './theme/themes.js';
import { DEFAULT_PALETTE_ID, resolvePalette } from './theme/palettes.js';

export const DEFAULT_WIDTH = 1280;
export const DEFAULT_HEIGHT = 720;

/** 规范类型名由 registry 派生，这里只放口语别名。 */
const EXTRA_ALIASES: Record<string, DiagramType> = {
  flow: 'Process',
  chart: 'Bar',
  graph: 'Universal',
  flowchart: 'Universal',
};

export interface RenderOptions {
  type: DiagramType;
  themeId?: string;
  fontId?: string;
  paletteId?: number;
  width?: number;
  height?: number;
  fontFamily?: string;
  fontFamilyCjk?: string;
  isHandDrawn?: boolean;
  textBehavior?: TextBehavior;
  seed?: number;
  showTitle?: boolean;
  /** 人工布局意图，优先于数据携带的布局 */
  layout?: LayoutSpec;
}

export interface ResolvedRenderOptions {
  type: DiagramType;
  theme: Theme;
  palette: string[];
  font: FontPair;
  width: number;
  height: number;
  isHandDrawn: boolean;
  textBehavior: TextBehavior;
  seed: number;
  showTitle: boolean;
  layout?: LayoutSpec;
}

export function resolveRenderOptions(options: RenderOptions): ResolvedRenderOptions {
  const theme = resolveTheme(options.themeId ?? DEFAULT_THEME_ID);
  const baseFont = resolveFont(options.fontId ?? theme.fontId ?? DEFAULT_FONT_ID);
  const font = {
    ...baseFont,
    latin: options.fontFamily ?? baseFont.latin,
    cjk: options.fontFamilyCjk ?? baseFont.cjk,
  };

  return {
    type: options.type,
    theme,
    palette: resolvePalette(options.paletteId ?? DEFAULT_PALETTE_ID),
    font,
    width: options.width ?? DEFAULT_WIDTH,
    height: options.height ?? DEFAULT_HEIGHT,
    isHandDrawn: options.isHandDrawn ?? theme.isHandDrawn,
    textBehavior: options.textBehavior ?? 'truncate',
    seed: options.seed ?? 0,
    showTitle: options.showTitle ?? true,
    layout: options.layout,
  };
}

/** 接受大小写不敏感的别名，返回规范类型名。 */
export function resolveDiagramType(value: string | undefined): DiagramType | undefined {
  if (!value) return undefined;
  const key = value.trim().toLowerCase();
  if (!key) return undefined;

  const canonical = DIAGRAM_TYPES.find((type) => type.toLowerCase() === key);
  if (canonical) return canonical;
  if (EXTRA_ALIASES[key]) return EXTRA_ALIASES[key];

  // 模型可能回中文类型名（目录里的名称）
  const byName = CHART_CATALOG.find((entry) => entry.name.toLowerCase() === key);
  if (byName) return byName.type;
  if (key.length < 2) return undefined;

  // 或带修饰的写法：「系统架构图」「ArchitectureDiagram」
  const contained = CHART_CATALOG.find((entry) => key.includes(entry.name.toLowerCase()));
  if (contained) return contained.type;
  const byEnglish = DIAGRAM_TYPES.find((type) => key.includes(type.toLowerCase()));
  if (byEnglish) return byEnglish;
  const partial = CHART_CATALOG.find((entry) => entry.name.toLowerCase().includes(key));
  return partial?.type;
}

/** 从已有数据反推最合适的图表类型。 */
export function inferDiagramType(data: {
  tableData?: { headers: string[] };
  graphData?: { nodes: unknown[] };
  archData?: { zones: unknown[] };
  items?: { value?: number; parentId?: string; label?: string }[];
}): DiagramType | undefined {
  if (data.tableData?.headers?.length) return 'Table';
  if (data.graphData?.nodes?.length) return 'Universal';
  if (data.archData?.zones?.length) return 'Architecture';
  const items = data.items ?? [];
  if (items.length === 0) return undefined;
  if (items.every((item) => typeof item.value === 'number')) return 'Bar';
  if (items.some((item) => item.parentId)) return 'OrgChart';
  return 'Process';
}
