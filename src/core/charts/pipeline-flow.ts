import type { ChartContext, ChartDefinition } from './definition.js';
import { lanesFromItems, renderLane } from './board-kit.js';
import { layoutBoard } from '../layout/engines/board.js';
import { renderArrow } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { ARROW_GAP, FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 交付流水线：阶段列 + 阶段内任务，阶段之间串箭头。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const stages = lanesFromItems(items);
  const layout = layoutBoard({
    lanes: stages.map((stage) => ({
      id: stage.id,
      label: stage.label,
      items: stage.items.map((item) => ({ id: item.id, label: item.label, description: item.description, minWidth: 0, minHeight: 0 })),
    })),
    area: ctx.area,
    spacing: spacingFor(hints),
    cardsAlong: 'column',
    maxCardHeight: 72,
  });

  const colorOf = new Map(stages.map((stage, index) => [stage.id, ctx.color(index)]));
  const parts: string[] = [];
  for (const group of layout.groups) {
    parts.push(
      renderLane(group, {
        font: options.font,
        handDrawn: options.isHandDrawn,
        seed: options.seed,
        color: colorOf.get(group.id) ?? ctx.color(0),
        orientation: 'column',
        variant: 'neutral',
      }),
    );
  }

  // 阶段间箭头：接在上一阶段最后一个任务之后
  const byStage = new Map<string, string[]>();
  for (const node of layout.nodes) {
    const key = node.groupId ?? '';
    byStage.set(key, [...(byStage.get(key) ?? []), node.id]);
  }
  const boxOf = new Map(layout.nodes.map((node) => [node.id, node.box]));
  const stageIds = layout.groups.map((group) => group.id);
  for (let index = 0; index < stageIds.length - 1; index += 1) {
    const current = byStage.get(stageIds[index]!) ?? [];
    const next = byStage.get(stageIds[index + 1]!) ?? [];
    const from = boxOf.get(current[current.length - 1] ?? '');
    const to = boxOf.get(next[0] ?? '');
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
        seed: options.seed + index,
        marker: ctx.marker,
      }),
    );
  }

  // 任务卡
  const byId = new Map(items.map((item) => [item.id, item]));
  for (const node of layout.nodes) {
    const item = byId.get(node.id);
    if (!item) continue;
    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: node.box.x + 12,
        y: node.box.y + 24,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [item.description ?? ''],
        x: node.box.x + 12,
        y: node.box.y + 44,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
  }

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const pipelineFlowDefinition: ChartDefinition<'PipelineFlow'> = {
  type: 'PipelineFlow',
  name: '交付流水线图',
  use: 'CI/CD 流程、发布流水线、审批流水线',
  fields: 'items 的 group 为阶段、label 为任务、description 为说明',
  dataShape: 'items',
  render,
};
