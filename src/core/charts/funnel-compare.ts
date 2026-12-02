import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 漏斗对比：两个方案并排漏斗，逐环节看转化差距。
 * 方案 A 与方案 B，掉在哪一环一目了然。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 3) return '';

  const { theme, font } = ctx.options;
  const stages = table.rows.map((row) => row[0] ?? '');
  const variants = table.headers.slice(1);
  const numbers = table.rows.map((row) => row.slice(1).map((cell) => Number(cell) || 0));
  const maxValue = Math.max(...numbers.flat(), 1);

  const labelWidth = Math.min(
    150,
    Math.max(...stages.map((stage) => ctx.metrics.width(stage, FONT.archGroup))) + SPACE.lg,
  );
  const panelWidth = (ctx.area.width - labelWidth) / variants.length;
  const stageHeight = Math.min(92, (ctx.area.height - FONT.archGroup * 2.4) / stages.length);

  const parts: string[] = [ctx.title()];

  variants.forEach((variant, variantIndex) => {
    const x = ctx.area.x + labelWidth + panelWidth * variantIndex;
    const color = ctx.color(variantIndex % 6);
    parts.push(
      renderTextBlock({
        lines: [truncateText(variant, panelWidth - SPACE.md, FONT.archGroup)],
        x: x + panelWidth / 2,
        y: ctx.area.y + FONT.archGroup,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
    );

    stages.forEach((stage, stageIndex) => {
      const y = ctx.area.y + FONT.archGroup * 2.4 + stageHeight * stageIndex;
      const value = numbers[stageIndex]![variantIndex] ?? 0;
      const ratio = value / maxValue;
      const width = Math.max(6, (panelWidth - SPACE.xl * 2) * ratio);
      const centerX = x + panelWidth / 2;
      const conversion = stageIndex === 0 ? 100 : Math.round((value / (numbers[stageIndex - 1]![variantIndex] || 1)) * 100);

      parts.push(
        renderPanel({
          x: centerX - width / 2,
          y,
          width,
          height: stageHeight - 10,
          radius: 5,
          fill: color,
          stroke: 'none',
          opacity: 0.9,
        }),
        renderTextBlock({
          lines: [`${Math.round(value)}`],
          x: centerX,
          y: y + (stageHeight - 10) / 2 + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.markInk,
          anchor: 'middle',
          weight: 700,
        }),
        renderTextBlock({
          lines: [`${conversion}%`],
          x: x + panelWidth - SPACE.sm,
          y: y + (stageHeight - 10) / 2 + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'end',
          weight: 600,
        }),
      );
    });
  });

  // 环节名在左侧
  stages.forEach((stage, stageIndex) => {
    const y = ctx.area.y + FONT.archGroup * 2.4 + stageHeight * stageIndex;
    parts.push(
      renderTextBlock({
        lines: [truncateText(stage, labelWidth - SPACE.lg, FONT.archGroup)],
        x: ctx.area.x,
        y: y + (stageHeight - 10) / 2 + FONT.archGroup * 0.34,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );
  });

  return parts.join('');
}

export const funnelCompareDefinition: ChartDefinition<'FunnelCompare'> = {
  type: 'FunnelCompare',
  name: '漏斗对比',
  use: '方案漏斗对照、环节转化、获客路径',
  fields: 'tableData 的 headers 首列外为方案，rows 首格为环节、其余为人数',
  dataShape: 'table',
  render,
};
