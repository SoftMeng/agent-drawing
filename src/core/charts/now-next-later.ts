import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCellCard } from './process-kit.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

const BUCKETS = ['现在', '下一步', '以后'] as const;

/** Now / Next / Later：三列时间带，条目卡按档位分列。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const columns: (typeof items)[] = [...BUCKETS.map(() => []), []];
  items.forEach((item) => {
    const name = item.group?.trim() || '';
    const match = BUCKETS.findIndex((bucket) => name.includes(bucket));
    columns[match >= 0 ? match : BUCKETS.length]!.push(item);
  });
  const visible = columns.map((column, index) => ({ column, index })).filter((entry) => entry.column.length > 0);

  const columnWidth = ctx.area.width / visible.length;
  const headerH = 32;
  const rowsCount = Math.max(...visible.map((entry) => entry.column.length));
  const available = ctx.area.height - headerH;
  const slot = Math.min(150, available / rowsCount);
  const top = ctx.area.y + headerH + (available - slot * rowsCount) / 2;
  const cardHeight = Math.min(72, slot - SPACE.md);
  const parts: string[] = [ctx.title()];

  visible.forEach((entry, columnIndex) => {
    const x = ctx.area.x + columnWidth * columnIndex;
    const family = familyOf(ctx.color(columnIndex));
    const name = entry.index < BUCKETS.length ? BUCKETS[entry.index]! : entry.column[0]?.group?.trim() || '未分类';

    parts.push(
      renderTextBlock({
        lines: [name],
        x: x + columnWidth / 2,
        y: ctx.area.y + FONT.archItem,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: family.accent,
        anchor: 'middle',
        weight: 700,
      }),
    );

    entry.column.forEach((item, itemIndex) => {
      const y = top + slot * itemIndex + (slot - cardHeight) / 2;
      parts.push(
        renderCellCard(
          { x: x + SPACE.lg, y, width: columnWidth - SPACE.lg * 2, height: cardHeight },
          item.label,
          item.description?.trim() || undefined,
          { font: options.font, handDrawn: options.isHandDrawn, seed: options.seed + itemIndex },
        ),
      );
    });
  });

  return parts.join('');
}

export const nowNextLaterDefinition: ChartDefinition<'NowNextLater'> = {
  type: 'NowNextLater',
  name: 'Now / Next / Later',
  use: '近期优先级、轻量路线图、三档排期',
  fields: 'items 的 group 为「现在 / 下一步 / 以后」档位、label 为事项、description 为说明',
  dataShape: 'items',
  render,
};
