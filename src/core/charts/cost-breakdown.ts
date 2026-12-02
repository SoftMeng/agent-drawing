import type { ChartContext, ChartDefinition } from './definition.js';
import { renderScoreRow } from './plot-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { SPACE } from '../design/tokens.js';

/** 成本构成：总成本带 + 分项占比行。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number' && item.value > 0);
  if (items.length === 0) return '';

  const total = items.reduce((sum, item) => sum + item.value!, 0);
  const max = Math.max(...items.map((item) => item.value!));
  const shown = items.slice(0, 8);
  const rows = shown.length + 1;
  const rowH = Math.min(64, (ctx.area.height - SPACE.sm) / rows);
  const top = ctx.area.y + (ctx.area.height - rowH * rows) / 2;
  const parts: string[] = [
    ctx.title(),
    renderScoreRow(
      {
        box: { x: ctx.area.x, y: top, width: ctx.area.width, height: rowH },
        label: '总成本',
        score: total.toLocaleString('zh-CN'),
        ratio: 1,
        color: DIAGRAM.connector,
        font: options.font,
        seed: options.seed,
        handDrawn: options.isHandDrawn,
      },
    ),
  ];

  shown.forEach((item, index) => {
    const color = familyOf(ctx.color(index % 6)).accent;
    parts.push(
      renderScoreRow(
        {
          box: { x: ctx.area.x, y: top + rowH * (index + 1), width: ctx.area.width, height: rowH },
          label: item.label,
          score: `${Math.round((item.value! / total) * 100)}% · ${item.value!.toLocaleString('zh-CN')}`,
          ratio: item.value! / max,
          color,
          font: options.font,
          seed: options.seed + index + 1,
          handDrawn: options.isHandDrawn,
        },
      ),
    );
  });

  return parts.join('');
}

export const costBreakdownDefinition: ChartDefinition<'CostBreakdown'> = {
  type: 'CostBreakdown',
  name: '成本构成图',
  use: '成本分项占比、费用结构、预算科目拆解',
  fields: 'items 的 label 为成本项、value 为金额',
  dataShape: 'items',
  render,
};
