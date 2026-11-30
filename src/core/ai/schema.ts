import { DIAGRAM_TYPES } from '../charts/registry.js';
import { DENSITIES, DIRECTIONS, HEIGHT_CLASSES, SIZE_CLASSES } from '../layout/vocabulary.js';
import { z } from 'zod';

const itemSchema = z.object({
  id: z.string().optional().describe('唯一标识，同一图内不可重复；可省略，由程序补齐'),
  label: z.string().describe('主标题，建议 2-12 个字'),
  description: z.string().optional().describe('补充说明，建议不超过 20 个字'),
  value: z.union([z.number(), z.string()]).optional().describe('数值，柱状、折线、散点等类型使用'),
  metric: z.string().optional().describe('指标展示文本（带单位），KpiCard 使用'),
  duration: z.number().optional().describe('持续时长，Gantt 使用'),
  secondary: z.number().optional().describe('第二维度数值，象限、双轴、区间、气泡散点使用'),
  group: z.string().optional().describe('分组名，多数类型用作分类或系列'),
});

const tableSchema = z.object({
  headers: z.array(z.string()).describe('表头'),
  rows: z.array(z.array(z.string())).describe('每行列数须与表头一致'),
});

const graphSchema = z.object({
  nodes: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      description: z.string().optional(),
      type: z.enum(['start', 'end', 'process', 'decision']).optional(),
      value: z.number().optional().describe('节点量级，仅 Sankey 需要'),
    }),
  ),
  edges: z.array(
    z.object({
      from: z.string().describe('起点节点 id'),
      to: z.string().describe('终点节点 id'),
      label: z.string().optional().describe('边上的条件或说明'),
      value: z.number().optional().describe('关系量级，仅 Sankey 需要'),
    }),
  ),
});

const archItemSchema = z.object({
  id: z.string(),
  label: z.string().describe('条目标题，2 到 8 个字'),
  description: z.string().optional(),
  icon: z.string().optional().describe('图标名（小写连字符，如 database / server / brain / user）'),
});

const archSchema = z.object({
  zones: z
    .array(
      z.object({
        id: z.string(),
        label: z.string().describe('分区标题，如「AI Agent 核心」'),
        columns: z.number().int().min(1).max(4).optional().describe('分区的分组排布列数；分组多于三个时给 2'),
        groups: z.array(
          z.object({
            id: z.string(),
            label: z.string().describe('分组标题；留空表示该分组只是并列清单'),
            columns: z.number().int().min(1).max(4).optional().describe('组内条目列数；纵向清单给 1，矩阵给 2'),
            items: z.array(archItemSchema),
          }),
        ),
      }),
    )
    .describe('并列分区，从左到右排列'),
  bands: z
    .array(
      z.object({
        id: z.string(),
        label: z.string().describe('通栏标题，如「基础设施」'),
        items: z.array(archItemSchema),
      }),
    )
    .optional()
    .describe('横跨整幅的底部层，没有就不给'),
  edges: z
    .array(
      z.object({
        from: z.string().describe('起点条目 id'),
        to: z.string().describe('终点条目 id'),
        label: z.string().optional(),
      }),
    )
    .optional()
    .describe('条目之间的调用关系'),
});

const layoutSchema = z.object({
  density: z.enum(DENSITIES).optional().describe('整体疏密档位'),
  direction: z.enum(DIRECTIONS).optional().describe('主流向'),
  emphasis: z.array(z.string()).optional().describe('需要突出的条目 id，按重要性排列'),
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
});

export const diagramSchema = z.object({
  type: z.enum(DIAGRAM_TYPES).describe('最适合的图表类型'),
  title: z.string().optional().describe('图表标题，不超过 20 个字'),
  // 多数类型用 items；Architecture 等类型只给 archData，items 可以不给
  items: z.array(itemSchema).default([]).describe('条目列表，多数类型使用'),
  tableData: tableSchema.optional().describe('仅 Table 类型使用'),
  graphData: graphSchema.optional().describe('仅 Universal 类型使用'),
  archData: archSchema.optional().describe('仅 Architecture 类型使用'),
  layout: layoutSchema.optional().describe('布局意图：语义档位，不含像素坐标'),
});

export type DiagramPayload = z.infer<typeof diagramSchema>;
