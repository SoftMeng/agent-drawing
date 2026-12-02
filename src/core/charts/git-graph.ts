import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCard } from '../primitives/card.js';
import { renderDot } from '../primitives/mark.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE, clamp } from '../design/tokens.js';

interface Commit {
  id: string;
  label: string;
  lane: number;
  row: number;
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 泳道表头高度：色点 + 分支名 */
const HEADER_H = 34;
/** 泳道内的横向留白 */
const LANE_GAP = SPACE.lg;
/** 提交卡尺寸区间 */
const CARD_MIN_H = 52;
const CARD_MAX_H = 76;
const CARD_MAX_W = 320;

/** 拓扑层：无入边为根（0），其余取父层最大值加一。 */
function levelsOf(ids: string[], edges: { from: string; to: string }[]): Map<string, number> {
  const parents = new Map<string, string[]>(ids.map((id) => [id, []]));
  for (const edge of edges) parents.get(edge.to)?.push(edge.from);

  const level = new Map<string, number>();
  const visiting = new Set<string>();
  const resolve = (id: string): number => {
    const cached = level.get(id);
    if (cached !== undefined) return cached;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const list = parents.get(id) ?? [];
    const value = list.length === 0 ? 0 : Math.max(...list.map(resolve)) + 1;
    visiting.delete(id);
    level.set(id, value);
    return value;
  };
  for (const id of ids) resolve(id);
  return level;
}

/** 版本分支图：分支为泳道列，拓扑层为行。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const graph = data.graphData;
  const nodes = graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label, description: item.description }));
  const edges = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const branches: string[] = [];
  const branchOf = new Map<string, string>();
  for (const node of nodes) {
    const branch = node.description?.trim() || 'main';
    branchOf.set(node.id, branch);
    if (!branches.includes(branch)) branches.push(branch);
  }

  const level = levelsOf(nodes.map((node) => node.id), edges);
  const laneOf = (id: string) => branches.indexOf(branchOf.get(id) ?? 'main');
  const ordered = [...nodes].sort((a, b) => (level.get(a.id)! - level.get(b.id)!) || laneOf(a.id) - laneOf(b.id));

  // 同层同泳道出现多个提交时纵向错开，避免重叠
  const taken = new Map<string, number>();
  const commits: Commit[] = ordered.map((node) => {
    const lane = laneOf(node.id);
    const key = `${lane}|${level.get(node.id)}`;
    const offset = taken.get(key) ?? 0;
    taken.set(key, offset + 1);
    return { id: node.id, label: node.label, lane, row: level.get(node.id)! + offset };
  });

  const rows = Math.max(...commits.map((commit) => commit.row)) + 1;
  const laneWidth = ctx.area.width / branches.length;
  const rowHeight = (ctx.area.height - HEADER_H) / rows;
  const cardWidth = Math.min(laneWidth - LANE_GAP * 2, CARD_MAX_W);
  const cardHeight = clamp(rowHeight * 0.46, CARD_MIN_H, CARD_MAX_H);
  const laneColor = branches.map((_, index) => familyOf(ctx.color(index)).accent);

  const boxOf = new Map<string, Box>();
  for (const commit of commits) {
    const laneX = ctx.area.x + commit.lane * laneWidth;
    boxOf.set(commit.id, {
      x: laneX + (laneWidth - cardWidth) / 2,
      y: ctx.area.y + HEADER_H + commit.row * rowHeight + (rowHeight - cardHeight) / 2,
      width: cardWidth,
      height: cardHeight,
    });
  }

  const parts: string[] = [ctx.title()];

  // 连线走在卡片之下：竖段落在泳道间隙，横段落在行边界，都不压卡片
  const gutter = laneWidth - cardWidth;
  const route = (from: Box, to: Box, source: Commit, target: Commit) => {
    const sx = from.x + from.width / 2;
    const exitY = from.y + from.height;
    if (source.lane === target.lane) {
      return [
        { x: sx, y: exitY },
        { x: sx, y: to.y },
      ];
    }
    const boundary = ctx.area.y + HEADER_H + (source.row + 1) * rowHeight;
    const entryY = to.y + to.height / 2;
    if (entryY <= boundary + 1) {
      return [
        { x: sx, y: exitY },
        { x: to.x + to.width / 2, y: entryY },
      ];
    }
    // 从目标卡的近侧汇入，走廊落在两卡之间的空隙
    const fromRight = target.lane < source.lane;
    const channelX = fromRight ? to.x + to.width + gutter / 2 : to.x - gutter / 2;
    return [
      { x: sx, y: exitY },
      { x: sx, y: boundary },
      { x: channelX, y: boundary },
      { x: channelX, y: entryY },
      { x: fromRight ? to.x + to.width : to.x, y: entryY },
    ];
  };

  edges.forEach((edge, index) => {
    const from = boxOf.get(edge.from);
    const to = boxOf.get(edge.to);
    const source = commits.find((commit) => commit.id === edge.from);
    const target = commits.find((commit) => commit.id === edge.to);
    if (!from || !to || !source || !target) return;
    parts.push(
      renderPolyline(route(from, to, source, target), {
        color: laneColor[target.lane]!,
        strokeWidth: 1.8,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        opacity: 0.9,
        sharp: true,
      }),
    );
  });

  // 泳道表头：色点 + 分支名，充当分区标题
  branches.forEach((branch, index) => {
    const laneX = ctx.area.x + index * laneWidth;
    const dotX = laneX + (laneWidth - cardWidth) / 2 + 6;
    parts.push(
      renderDot({ cx: dotX, cy: ctx.area.y + 10, r: 5, fill: laneColor[index]! }),
      renderTextBlock({
        lines: [branch],
        x: dotX + 13,
        y: ctx.area.y + 15,
        fontSize: FONT.archGroupTitle,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: laneColor[index]!,
        anchor: 'start',
        weight: 600,
      }),
    );
  });

  for (const commit of commits) {
    const box = boxOf.get(commit.id)!;
    parts.push(
      renderCard({
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        label: commit.label,
        font: options.font,
        fontSize: FONT.archItem,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: laneColor[commit.lane],
        handDrawn: options.isHandDrawn,
        seed: options.seed + commit.lane,
      }),
    );
  }

  return parts.join('');
}

export const gitGraphDefinition: ChartDefinition<'GitGraph'> = {
  type: 'GitGraph',
  name: '版本分支图',
  use: 'Git 分支与合并、发布链路、特性并行',
  fields: 'graphData 节点 label 为提交说明、description 为分支名（缺省 main），边为父子提交',
  dataShape: 'graph',
  render,
};
