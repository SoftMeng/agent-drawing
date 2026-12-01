import type { EngineEdge, EngineLayout, EngineNode } from './types.js';
import type { Rect } from './types.js';
import type { SpacingRoles } from '../spacing.js';

export interface AlluvialCategorySpec {
  id: string;
  label: string;
}

export interface AlluvialCellSpec {
  category: string;
  value: number;
}

export interface AlluvialRequest {
  /** 时间轴上的各个阶段，从左到右 */
  stages: string[];
  categories: AlluvialCategorySpec[];
  /** 每个阶段每个分类的量 */
  cells: { stage: string; category: string; value: number }[];
  area: Rect;
  spacing: SpacingRoles;
}

/** 分类之间的竖直间隙。 */
const CATEGORY_GAP = 6;
/** 缎带侧边采样点数。 */
const SIDE_STEPS = 12;

/**
 * 冲积图：时间从左到右，各分类的流量在阶段之间流动。
 * 每个阶段按自身总量归一，缎带宽度即流量。
 */
export function layoutAlluvial(request: AlluvialRequest): EngineLayout {
  const { area, stages, categories } = request;
  if (stages.length === 0 || categories.length === 0) {
    return { nodes: [], edges: [], groups: [], width: area.width, height: area.height };
  }

  const valueOf = (stage: string, category: string) =>
    request.cells
      .filter((cell) => cell.stage === stage && cell.category === category)
      .reduce((sum, cell) => sum + Math.max(0, cell.value), 0);

  // 阶段是窄轴柱，柱与柱之间留出缎带的流动空间
  const axisWidth = 22;
  const gap =
    stages.length > 1 ? (area.width - stages.length * axisWidth) / (stages.length - 1) : 0;
  const stageHeight = area.height;

  const nodes: EngineNode[] = [];
  const groups: EngineLayout['groups'] = [];
  /** 每个阶段的每个分类所占的竖直区间 */
  const bands = new Map<string, { top: number; bottom: number }>();

  stages.forEach((stage, stageIndex) => {
    const stageX = area.x + stageIndex * (axisWidth + gap);
    const stageY = area.y;
    const total = categories.reduce((sum, category) => sum + valueOf(stage, category.id), 0);

    groups.push({
      id: stage,
      label: stage,
      box: { x: stageX, y: stageY, width: axisWidth, height: stageHeight },
      labelPoint: { x: stageX + axisWidth / 2, y: stageY - 10 },
      childIds: categories.map((category) => `${stage}|${category.id}`),
    });

    // 每个阶段内部按占比排布，总量为零时平均分
    const usable = stageHeight - (categories.length - 1) * CATEGORY_GAP;
    let cursor = stageY;
    categories.forEach((category, categoryIndex) => {
      const share = total > 0 ? valueOf(stage, category.id) / total : 1 / categories.length;
      const height = Math.max(4, usable * share);
      bands.set(`${stage}|${category.id}`, { top: cursor, bottom: cursor + height });
      nodes.push({
        id: `${stage}|${category.id}`,
        groupId: stage,
        box: {
          x: stageX,
          y: cursor,
          width: axisWidth,
          height,
        },
      });
      cursor += height + CATEGORY_GAP;
    });
  });

  const edges: EngineEdge[] = [];
  for (let stageIndex = 0; stageIndex < stages.length - 1; stageIndex += 1) {
    const fromStage = stages[stageIndex]!;
    const toStage = stages[stageIndex + 1]!;
    const x1 = area.x + stageIndex * (axisWidth + gap) + axisWidth;
    const x2 = area.x + (stageIndex + 1) * (axisWidth + gap);

    categories.forEach((category) => {
      const from = bands.get(`${fromStage}|${category.id}`);
      const to = bands.get(`${toStage}|${category.id}`);
      if (!from || !to) return;
      const points: { x: number; y: number }[] = [];
      // 上缘：源段顶 → 目标段顶
      points.push({ x: x1, y: from.top });
      const c1 = { x: x1 + (x2 - x1) * 0.5, y: from.top };
      const c2 = { x: x1 + (x2 - x1) * 0.5, y: to.top };
      for (let i = 1; i <= SIDE_STEPS; i += 1) {
        const t = i / SIDE_STEPS;
        const u = 1 - t;
        points.push({
          x: u * u * x1 + 2 * u * t * c1.x + t * t * x2,
          y: u * u * from.top + 2 * u * t * c1.y + t * t * to.top,
        });
      }
      // 下缘：目标段底 → 源段底
      points.push({ x: x2, y: to.bottom });
      const b1 = { x: x1 + (x2 - x1) * 0.5, y: to.bottom };
      const b2 = { x: x1 + (x2 - x1) * 0.5, y: from.bottom };
      for (let i = 1; i <= SIDE_STEPS; i += 1) {
        const t = i / SIDE_STEPS;
        const u = 1 - t;
        points.push({
          x: u * u * x2 + 2 * u * t * b1.x + t * t * x1,
          y: u * u * to.bottom + 2 * u * t * b1.y + t * t * from.bottom,
        });
      }

      edges.push({
        id: `ribbon-${fromStage}-${toStage}-${category.id}`,
        from: `${fromStage}|${category.id}`,
        to: `${toStage}|${category.id}`,
        points,
      });
    });
  }

  return {
    nodes,
    edges,
    groups,
    width: area.width,
    height: area.height,
  };
}
