import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode } from '../primitives/node.js';
import { truncateText } from '../text/layout.js';
import { FONT } from '../design/tokens.js';

/** 单位半径下六边形的宽高比：宽 = √3r，高 = 2r。 */
const HEX_W = Math.sqrt(3);
const HEX_H = 2;
/** 相邻两行的垂直间距（1.5r）。 */
const ROW_STEP = 1.5;

/**
 * 蜂巢图：六边形网格铺满版面，一类一色。
 * 半径由可用面积一次解出，行间错开半格。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font, textBehavior, isHandDrawn, seed } = options;
  const categories = [...new Set(items.map((item) => item.group?.trim() || '默认'))];
  const colorOf = new Map(categories.map((name, index) => [name, ctx.color(index % 6)]));

  const count = items.length;
  const cols = Math.max(1, Math.ceil(Math.sqrt(count * 1.7)));
  const rows = Math.ceil(count / cols);

  const radius = Math.max(
    18,
    Math.min(
      120,
      Math.min(
        ctx.area.width / ((cols + 0.5) * HEX_W),
        ctx.area.height / (rows * ROW_STEP + 0.5),
      ),
    ),
  );
  const width = HEX_W * radius;
  const height = HEX_H * radius;

  const gridWidth = (cols - 1) * width + width + width / 2;
  const gridHeight = (rows - 1) * ROW_STEP * radius + height;
  const originX = ctx.area.x + (ctx.area.width - gridWidth) / 2;
  const originY = ctx.area.y + (ctx.area.height - gridHeight) / 2;

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const cx = originX + width / 2 + col * width + (row % 2 ? width / 2 : 0);
    const cy = originY + radius + row * ROW_STEP * radius;

    parts.push(
      renderNode({
        x: cx - width / 2,
        y: cy - radius,
        width,
        height,
        label: truncateText(item.label, width - 18, FONT.archItem),
        color: colorOf.get(item.group?.trim() || '默认')!,
        shape: 'hex',
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
        fontSize: FONT.archItem,
      }),
    );
  });

  return parts.join('');
}

export const honeycombDefinition: ChartDefinition<'Honeycomb'> = {
  type: 'Honeycomb',
  name: '蜂巢图',
  use: '主题分布、模块拼图、分类面积占比',
  fields: 'items 的 label 为条目名、group 为分类',
  dataShape: 'items',
  render,
};
