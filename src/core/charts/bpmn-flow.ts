import type { ChartContext, ChartDefinition } from './definition.js';
import { lanesFromItems, renderLane } from './board-kit.js';
import { layoutBoard } from '../layout/engines/board.js';
import { parseUmlNode, renderUmlNode } from './uml-kit.js';
import { renderArrow } from '../primitives/connector.js';
import { DIAGRAM } from '../theme/diagram.js';
import { ARROW_GAP, FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** BPMN 流程图：泳道（角色）× 任务 / 判定 / 起止点。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const lanes = lanesFromItems(items);
  const layout = layoutBoard({
    lanes: lanes.map((lane) => ({
      id: lane.id,
      label: lane.label,
      items: lane.items.map((item) => ({
        id: item.id,
        label: item.label,
        description: item.description,
        minWidth: 0,
        minHeight: 0,
      })),
    })),
    area: ctx.area,
    spacing: spacingFor(hints),
    cardsAlong: 'row',
  });

  const colorOf = new Map(lanes.map((lane, index) => [lane.id, ctx.color(index)]));
  const parts: string[] = [];
  for (const group of layout.groups) {
    parts.push(
      renderLane(group, {
        font: options.font,
        handDrawn: options.isHandDrawn,
        seed: options.seed,
        color: colorOf.get(group.id) ?? ctx.color(0),
        orientation: 'row',
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  const boxOf = new Map(layout.nodes.map((node) => [node.id, node.box]));

  // 同泳道内相邻任务之间画流转箭头
  const byLane = new Map<string, string[]>();
  for (const node of layout.nodes) {
    const key = node.groupId ?? '';
    byLane.set(key, [...(byLane.get(key) ?? []), node.id]);
  }
  for (const ids of byLane.values()) {
    for (let i = 0; i < ids.length - 1; i += 1) {
      const from = boxOf.get(ids[i]!);
      const to = boxOf.get(ids[i + 1]!);
      if (!from || !to) continue;
      parts.push(
        renderArrow({
          x1: from.x + from.width,
          y1: from.y + from.height / 2,
          x2: to.x - ARROW_GAP,
          y2: to.y + to.height / 2,
          color: DIAGRAM.connector,
          strokeWidth: options.theme.strokeWidth,
          handDrawn: options.isHandDrawn,
          seed: options.seed + i,
          marker: ctx.marker,
        }),
      );
    }
  }

  layout.nodes.forEach((node, index) => {
    const item = byId.get(node.id);
    if (!item) return;
    const parsed = parseUmlNode({ id: item.id, label: item.label, description: item.description });
    parts.push(
      renderUmlNode(parsed, node.box, {
        font: options.font,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        color: colorOf.get(node.groupId ?? '') ?? ctx.color(0),
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const bpmnFlowDefinition: ChartDefinition<'BpmnFlow'> = {
  type: 'BpmnFlow',
  name: 'BPMN 流程图',
  use: '业务流程建模、审批流、跨角色协作',
  fields: 'items 的 group 为泳道角色，label 为节点（以 ? 结尾即判定），id 取 start/end 画起止点',
  dataShape: 'items',
  render,
};
