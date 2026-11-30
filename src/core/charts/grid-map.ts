import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { sequentialFill, type LabelStyle } from './matrix-kit.js';
import { truncateText } from '../text/layout.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

interface RegionBlock {
  name: string;
  entries: { label: string; value: number }[];
  columns: number;
  rows: number;
}

/** 一行最多占画布宽度的比例：留出余量让块分行，构图不摊成一条。 */
const ROW_WIDTH_RATIO = 0.78;

/**
 * 网格地图：地理区域简化成等大的格子块，每块内的格子是一个单位。
 * 格子全局等大，区域面积正比于单位数 —— 面积即数量，这是网格地图的读法。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const regions = new Map<string, { label: string; value: number }[]>();
  for (const item of items) {
    const region = item.group?.trim() || '全部';
    if (!regions.has(region)) regions.set(region, []);
    regions.get(region)!.push({ label: item.label, value: item.value! });
  }

  const blocks: RegionBlock[] = [...regions.entries()].map(([name, entries]) => {
    const columns = Math.ceil(Math.sqrt(entries.length));
    return { name, entries, columns, rows: Math.ceil(entries.length / columns) };
  });

  const overallMax = Math.max(...items.map((item) => item.value!));
  const gap = SPACE.md;
  const titleBand = FONT.archItem * 1.9;
  const headerHeight = FONT.archItem * 1.9;
  const inset = SPACE.sm;
  const padding = SPACE.sm;

  const cellSize = solveCellSize(blocks, ctx.area.width, ctx.area.height - titleBand, gap, headerHeight, padding);
  const placement = packBlocks(blocks, cellSize, ctx.area.width * ROW_WIDTH_RATIO, gap, headerHeight, padding);
  const originX = ctx.area.x + Math.max(0, (ctx.area.width - placement.width) / 2);
  const originY = ctx.area.y + titleBand + Math.max(0, (ctx.area.height - titleBand - placement.height) / 2);

  const style: LabelStyle = { font, ink: theme.mutedColor, fontSize: FONT.axisLabel };
  const parts: string[] = [ctx.title()];

  placement.blocks.forEach(({ block, x, y }) => {
    const blockWidth = block.columns * cellSize + padding * 2;
    const blockHeight = headerHeight + block.rows * cellSize + padding;
    const blockX = originX + x;
    const blockY = originY + y;
    parts.push(
      renderPanel({
        x: blockX,
        y: blockY,
        width: blockWidth,
        height: blockHeight,
        radius: 12,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
        handDrawn: false,
        seed: 0,
      }),
      renderTextBlock({
        lines: [truncateText(block.name, blockWidth - inset * 2, FONT.archItem)],
        x: blockX + inset,
        y: blockY + FONT.archItem,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 700,
      }),
    );

    block.entries.forEach((entry, entryIndex) => {
      const cellX = blockX + padding + cellSize * (entryIndex % block.columns);
      const cellY = blockY + headerHeight + cellSize * Math.floor(entryIndex / block.columns);
      const fill = sequentialFill(theme.primaryColor, entry.value, overallMax);
      parts.push(
        renderPanel({
          x: cellX + 2,
          y: cellY + 2,
          width: Math.max(4, cellSize - 4),
          height: Math.max(4, cellSize - 4),
          radius: 7,
          fill,
          stroke: 'none',
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed + entryIndex * 3 + block.name.length,
        }),
      );
      if (cellSize > 46) {
        parts.push(
          renderTextBlock({
            lines: [truncateText(entry.label, cellSize - 12, style.fontSize)],
            x: cellX + cellSize / 2,
            y: cellY + cellSize / 2 + style.fontSize * 0.35,
            fontSize: style.fontSize,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: readableText(fill, DIAGRAM.cardInk, '#ffffff'),
            anchor: 'middle',
            weight: 500,
          }),
        );
      }
    });
  });

  return parts.join('');
}

/** 取能容下全部块的最大等边格子：从上限逐档收敛。 */
function solveCellSize(
  blocks: RegionBlock[],
  areaWidth: number,
  areaHeight: number,
  gap: number,
  headerHeight: number,
  padding: number,
): number {
  let best = 8;
  for (let size = 180; size >= 12; size -= 2) {
    const placement = packBlocks(blocks, size, areaWidth * ROW_WIDTH_RATIO, gap, headerHeight, padding);
    if (placement.width <= areaWidth * ROW_WIDTH_RATIO && placement.height <= areaHeight) {
      best = size;
      break;
    }
  }
  return best;
}

interface Placement {
  blocks: { block: RegionBlock; x: number; y: number }[];
  width: number;
  height: number;
}

/** 块按顺序左到右排布，超出宽度换行；行高取该行最高的块。 */
function packBlocks(
  blocks: RegionBlock[],
  cellSize: number,
  areaWidth: number,
  gap: number,
  headerHeight: number,
  padding: number,
): Placement {
  const placed: Placement['blocks'] = [];
  let cursorX = 0;
  let cursorY = 0;
  let rowHeight = 0;
  let width = 0;

  for (const block of blocks) {
    const blockWidth = block.columns * cellSize + padding * 2;
    const blockHeight = headerHeight + block.rows * cellSize + padding;
    if (cursorX > 0 && cursorX + blockWidth > areaWidth) {
      cursorY += rowHeight + gap;
      cursorX = 0;
      rowHeight = 0;
    }
    placed.push({ block, x: cursorX, y: cursorY });
    cursorX += blockWidth + gap;
    rowHeight = Math.max(rowHeight, blockHeight);
    width = Math.max(width, cursorX - gap);
  }

  return { blocks: placed, width, height: cursorY + rowHeight };
}

export const gridMapDefinition: ChartDefinition<'GridMap'> = {
  type: 'GridMap',
  name: '网格地图',
  use: '区域分块、单位格子统计、空间占比速览',
  fields: 'items 的 label 为单位、group 为区域、value 为数值',
  dataShape: 'items',
  render,
};
