import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { layoutTree } from '../layout/engines/index.js';
import { densityFactor } from '../layout/resolve.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 径向树：根在圆心，叶子沿圆周铺开，层级用半径表示。
 * 树状关系一眼成环，适合看广度与深度的对比。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const layout = layoutTree({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      description: item.description,
      parentId: item.parentId,
    })),
    area: ctx.area,
    spacing: densityFactor(ctx.hints),
    direction: 'vertical',
  });

  if (layout.nodes.length === 0) return '';

  const centers = layout.nodes.map((node) => ({
    id: node.id,
    order: node.box.x + node.box.width / 2,
    depth: node.box.y + node.box.height / 2,
  }));
  const minOrder = Math.min(...centers.map((center) => center.order));
  const maxOrder = Math.max(...centers.map((center) => center.order));
  const minDepth = Math.min(...centers.map((center) => center.depth));
  const maxDepth = Math.max(...centers.map((center) => center.depth));

  const centerX = ctx.area.x + ctx.area.width / 2;
  const centerY = ctx.area.y + ctx.area.height / 2;
  const outerRadius = Math.min(ctx.area.width, ctx.area.height) / 2 - 76;
  const innerRadius = 26;

  // 叶子等分圆周，但留出一个叶位的缺口：首尾叶子不会叠在同一个角度上
  const parentIds = new Set(items.map((item) => item.parentId).filter(Boolean));
  const leafCount = Math.max(1, items.filter((item) => !parentIds.has(item.id)).length);
  const leafAngle = (Math.PI * 2) / leafCount;
  const angleRange = Math.PI * 2 - leafAngle;

  const positions = new Map<string, { x: number; y: number }>();
  for (const center of centers) {
    const span = maxOrder - minOrder || 1;
    const angle =
      ((center.order - minOrder) / span) * angleRange - Math.PI / 2 + leafAngle / 2;
    const depthRatio = (center.depth - minDepth) / (maxDepth - minDepth || 1);
    const radius = innerRadius + depthRatio * (outerRadius - innerRadius);
    positions.set(center.id, {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    });
  }

  const parts: string[] = [ctx.title()];

  for (const edge of layout.edges) {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    if (!from || !to) continue;
    parts.push(
      renderPolyline([from, to], {
        color: DIAGRAM.connector,
        strokeWidth: 1.4,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed,
        opacity: 0.7,
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  for (const [id, position] of positions) {
    const item = byId.get(id);
    const isRoot = !item?.parentId;
    parts.push(
      renderDot({
        cx: position.x,
        cy: position.y,
        r: isRoot ? 9 : 6,
        fill: ctx.color(isRoot ? 0 : 2),
        stroke: theme.backgroundColor,
        strokeWidth: 1.6,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [truncateText(item?.label ?? id, 96, FONT.archItem)],
        x: position.x,
        y: position.y + (isRoot ? 26 : 22),
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: isRoot ? DIAGRAM.zoneInk : DIAGRAM.cardInk,
        anchor: 'middle',
        weight: isRoot ? 700 : 500,
      }),
    );
  }

  return parts.join('');
}

export const radialTreeDefinition: ChartDefinition<'RadialTree'> = {
  type: 'RadialTree',
  name: '径向树',
  use: '树状关系的环形展开、层级深度对照',
  fields: 'items 的 label 为节点名、parentId 为上级节点',
  dataShape: 'items',
  render,
};
