import type { FontPair } from '../types.js';
import type { Rect } from '../util/geometry.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { shapePath } from '../shape/paths.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 流程方法论族共用件：网格单元格卡。
 * 服务蓝图 / SIPOC / RACI / 集成计划都用「行 × 列」的网格版式，卡片形态共用。
 */

export interface CellCardStyle {
  font: FontPair;
  handDrawn: boolean;
  seed: number;
}

/** 单元格卡：白底浅描边，主标题 + 注解（可空）。 */
export function renderCellCard(
  box: Rect,
  label: string,
  note: string | undefined,
  style: CellCardStyle,
): string {
  const parts = [
    renderSurface({
      path: shapePath('rect', box.width, box.height, style.seed, style.handDrawn, 8),
      x: box.x,
      y: box.y,
      fill: DIAGRAM.cardFill,
      stroke: DIAGRAM.cardStroke,
      strokeWidth: 1.2,
    }),
    renderTextBlock({
      lines: [truncateText(label, box.width - SPACE.md * 2, FONT.archItem)],
      x: box.x + SPACE.md,
      y: box.y + 22,
      fontSize: FONT.archItem,
      fontFamily: style.font.latin,
      fontFamilyCjk: style.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 600,
    }),
  ];
  if (note) {
    parts.push(
      renderTextBlock({
        lines: [truncateText(note, box.width - SPACE.md * 2, FONT.archItemMin)],
        x: box.x + SPACE.md,
        y: box.y + 40,
        fontSize: FONT.archItemMin,
        fontFamily: style.font.latin,
        fontFamilyCjk: style.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
  }
  return parts.join('');
}

/** 单元格内边缩：卡与格线留白。 */
export function insetCell(box: Rect, gap = 4): Rect {
  return {
    x: box.x + gap,
    y: box.y + gap,
    width: Math.max(0, box.width - gap * 2),
    height: Math.max(0, box.height - gap * 2),
  };
}

/** 内容高度封顶并在内容区里居中：网格类版式不留空旷的巨格。 */
export function boundedArea(area: Rect, maxHeight: number): Rect {
  const height = Math.min(area.height, maxHeight);
  return { x: area.x, y: area.y + (area.height - height) / 2, width: area.width, height };
}
