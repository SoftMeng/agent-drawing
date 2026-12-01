import { mkdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import type { DiagramData } from '../core/types.js';
import type { LayoutSpec } from '../core/layout/types.js';
import { CHART_CATALOG, DIAGRAM_TYPES, type DiagramType } from '../core/charts/registry.js';
import { DENSITIES, DIRECTIONS, HEIGHT_CLASSES, LAYOUT_VOCABULARY, SIZE_CLASSES } from '../core/layout/vocabulary.js';
import { drawFromData, drawFromText, drawToFile } from '../core/draw.js';
import { readEmbeddedData } from '../core/export/embedded.js';
import { errorKindLabel } from '../core/errors.js';
import { inferDiagramType } from '../core/render-options.js';
import { THEMES } from '../core/theme/themes.js';
import { PALETTES } from '../core/theme/palettes.js';
import { FONT_PAIRS } from '../core/theme/fonts.js';

const SERVER_INFO = { name: 'agent-draw', version: '0.1.0' };

const layoutShape = {
  density: z.enum(DENSITIES).optional().describe('整体疏密档位'),
  direction: z.enum(DIRECTIONS).optional().describe('主流向'),
  emphasis: z.array(z.string()).optional().describe('需要突出的条目 id'),
  nodeSizes: z
    .array(
      z.object({
        id: z.string(),
        width: z.enum(SIZE_CLASSES).optional(),
        height: z.enum(HEIGHT_CLASSES).optional(),
      }),
    )
    .optional()
    .describe('个别节点的尺寸档位'),
};

export function createMcpServer(): McpServer {
  const server = new McpServer(SERVER_INFO);

  server.registerTool(
    'render_diagram',
    {
      title: '渲染图表',
      description:
        '把一段自然语言描述（或结构化图表数据）渲染成 PNG / SVG 图片。返回生成文件的绝对路径。',
      inputSchema: {
        text: z.string().optional().describe('要可视化的内容描述；与 data 二选一'),
        data: z
          .object({
            title: z.string().optional(),
            items: z
              .array(
                z.object({
                  id: z.string().optional(),
                  label: z.string(),
                  description: z.string().optional(),
                  value: z.number().optional(),
                  group: z.string().optional(),
                }),
              )
              .optional(),
            tableData: z
              .object({
                headers: z.array(z.string()),
                rows: z.array(z.array(z.string())),
              })
              .optional(),
            graphData: z
              .object({
                nodes: z.array(
                  z.object({
                    id: z.string(),
                    label: z.string(),
                    description: z.string().optional(),
                    type: z.enum(['start', 'end', 'process', 'decision']).optional(),
                  }),
                ),
                edges: z.array(
                  z.object({
                    from: z.string(),
                    to: z.string(),
                    label: z.string().optional(),
                  }),
                ),
              })
              .optional(),
            layout: z.object(layoutShape).optional(),
          })
          .optional()
          .describe('已结构化的图表数据；与 text 二选一'),
        type: z.enum(DIAGRAM_TYPES).optional().describe('强制图表类型；缺省时由 AI 自动判断'),
        layout: z.object(layoutShape).optional().describe('布局意图：语义档位，不含像素坐标'),
        theme: z.enum(['clean', 'napkin', 'marker', 'editorial']).optional(),
        palette: z.number().int().min(0).max(4).optional(),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
        outputPath: z.string().optional().describe('输出文件路径；缺省时写入系统临时目录'),
        format: z.enum(['png', 'svg']).optional().describe('输出格式，缺省按 outputPath 扩展名判断'),
        embedData: z.boolean().optional().describe('把结构化图表数据内嵌进 PNG：图片同时是源文件'),
        transparent: z.boolean().optional().describe('透明底：PNG 与 SVG 都不画背景'),
        border: z.number().int().nonnegative().optional().describe('内容区额外留白（画布尺寸不变）'),
        embedFonts: z.boolean().optional().describe('SVG 内嵌拉丁字体：换台机器打开不掉字'),
      },
    },
    async (args) => {
      try {
        const result = await render(args);
        const summary = {
          type: result.type,
          title: result.title,
          provider: result.provider,
          model: result.model,
          repairs: result.repairs,
          files: result.files.map((file) => ({ path: file.path, format: file.format, bytes: file.bytes })),
        };
        return {
          content: [{ type: 'text' as const, text: JSON.stringify(summary, null, 2) }],
          structuredContent: summary as Record<string, unknown>,
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        const label = errorKindLabel(error);
        return {
          content: [{ type: 'text' as const, text: `渲染失败${label ? `（${label}）` : ''}：${message}` }],
          isError: true,
        };
      }
    },
  );

  server.registerTool(
    'extract_diagram',
    {
      title: '取回图表数据',
      description:
        '从 PNG 里取回内嵌的结构化图表数据。只有用 embedData 渲染出的图片才带数据。取回后可改数据重渲染。',
      inputSchema: {
        path: z.string().describe('PNG 文件路径'),
      },
    },
    async (args) => {
      try {
        const payload = readEmbeddedData(await readFile(args.path));
        if (!payload) {
          throw new Error('图片里没有内嵌数据（需用 embedData 渲染）。');
        }
        return {
          content: [{ type: 'text' as const, text: JSON.stringify(payload, null, 2) }],
          structuredContent: payload as unknown as Record<string, unknown>,
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: 'text' as const, text: `取回失败：${message}` }],
          isError: true,
        };
      }
    },
  );

  server.registerTool(
    'list_diagram_types',
    {
      title: '列出图表类型',
      description: '列出所有支持的图表类型、适用场景、所需数据字段与布局意图词表。',
      inputSchema: {},
    },
    async () => ({
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify({ types: CHART_CATALOG, layout: LAYOUT_VOCABULARY }, null, 2),
        },
      ],
      structuredContent: {
        types: CHART_CATALOG,
        layout: LAYOUT_VOCABULARY,
      } as Record<string, unknown>,
    }),
  );

  server.registerTool(
    'list_themes',
    {
      title: '列出主题与样式',
      description: '列出可用主题、配色方案与字体栈。',
      inputSchema: {},
    },
    async () => {
      const payload = {
        themes: THEMES.map((theme) => ({
          id: theme.id,
          name: theme.name,
          isHandDrawn: theme.isHandDrawn,
        })),
        palettes: PALETTES.map((palette, index) => ({ index, colors: palette })),
        fonts: FONT_PAIRS.map((font) => ({ id: font.id, name: font.name })),
      };
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(payload, null, 2) }],
        structuredContent: payload as unknown as Record<string, unknown>,
      };
    },
  );

  return server;
}

interface McpDiagramData {
  title?: string;
  items?: {
    id?: string;
    label: string;
    description?: string;
    value?: number;
    group?: string;
  }[];
  tableData?: { headers: string[]; rows: string[][] };
  graphData?: {
    nodes: {
      id: string;
      label: string;
      description?: string;
      type?: 'start' | 'end' | 'process' | 'decision';
    }[];
    edges: { from: string; to: string; label?: string }[];
  };
  layout?: LayoutSpec;
}

function toDiagramData(input: McpDiagramData): DiagramData {
  return {
    title: input.title ?? 'Untitled',
    items: (input.items ?? []).map((item, index) => ({
      ...item,
      id: item.id ?? `item-${index}`,
      label: item.label,
    })),
    tableData: input.tableData,
    graphData: input.graphData,
    layout: input.layout,
  };
}

async function render(args: {
  text?: string;
  data?: McpDiagramData;
  type?: DiagramType;
  layout?: LayoutSpec;
  theme?: string;
  palette?: number;
  width?: number;
  height?: number;
  outputPath?: string;
  format?: 'png' | 'svg';
  embedData?: boolean;
  transparent?: boolean;
  border?: number;
  embedFonts?: boolean;
}) {
  const options = {
    themeId: args.theme,
    paletteId: args.palette,
    width: args.width,
    height: args.height,
    layout: args.layout,
    embedData: args.embedData,
    transparent: args.transparent,
    border: args.border,
    embedFonts: args.embedFonts,
  };

  const result = args.data
    ? (() => {
        const data = toDiagramData(args.data!);
        return drawFromData(data, {
          ...options,
          type: args.type ?? inferDiagramType(data) ?? 'Process',
        });
      })()
    : await drawFromText(args.text ?? '', { ...options, type: args.type });

  const outputPath = args.outputPath ?? (await defaultOutputPath(result.title, args.format ?? 'png'));
  await mkdir(dirname(outputPath), { recursive: true });
  return drawToFile(result, outputPath, options);
}

async function defaultOutputPath(title: string, format: 'png' | 'svg'): Promise<string> {
  const slug =
    title
      .toLowerCase()
      .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'diagram';
  const dir = join(tmpdir(), 'agent-draw');
  await mkdir(dir, { recursive: true });
  return join(dir, `${slug}.${format}`);
}

export async function startStdioServer(): Promise<void> {
  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
