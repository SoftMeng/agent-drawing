import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderRibbon } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

interface Category {
  label: string;
  value: number;
  count: number;
}

/** 平行集：相邻维度轴之间按类别连接缎带，缎带粗细 = 样本数。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const table = data.tableData;
  if (!table || table.headers.length < 2 || table.rows.length === 0) return '';

  const plot = {
    x: ctx.area.x + 60,
    y: ctx.area.y + 50,
    width: ctx.area.width - 120,
    height: ctx.area.height - 110,
  };
  const step = plot.width / (table.headers.length - 1);

  // 每个维度的类别与占比
  const dimensions = table.headers.map((header, column) => {
    const counts = new Map<string, number>();
    for (const row of table.rows) {
      const key = row[column] ?? '';
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const total = table.rows.length;
    const categories: Category[] = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([label, count]) => ({ label, value: count / total, count }));
    return { header, categories };
  });

  const parts: string[] = [];

  // 缎带：相邻两轴之间，类别值相同则连通
  for (let d = 0; d < dimensions.length - 1; d += 1) {
    const left = dimensions[d]!;
    const right = dimensions[d + 1]!;
    const x1 = plot.x + step * d;
    const x2 = plot.x + step * (d + 1);
    const ribbon = new Map<string, number>();
    for (const row of table.rows) {
      const key = `${row[d] ?? ''}|${row[d + 1] ?? ''}`;
      ribbon.set(key, (ribbon.get(key) ?? 0) + 1);
    }
    const offsetOf = (dimension: { categories: Category[] }, label: string, side: 'top' | 'bottom') => {
      let cursor = side === 'top' ? 0 : 1;
      for (const category of dimension.categories) {
        if (category.label === label) return cursor;
        cursor += category.value;
      }
      return cursor;
    };
    for (const [key, count] of ribbon) {
      const [leftLabel, rightLabel] = key.split('|');
      const leftStart = offsetOf(left, leftLabel ?? '', 'top');
      const rightStart = offsetOf(right, rightLabel ?? '', 'top');
      const thickness = (count / table.rows.length) * plot.height;
      const y1 = plot.y + leftStart * plot.height;
      const y2 = plot.y + rightStart * plot.height;
      const mid = (y1 + y2) / 2;
      parts.push(
        renderRibbon({
          x1,
          y1: mid,
          w1: thickness,
          x2,
          y2: mid,
          w2: thickness,
          color: ctx.color(d % 6),
          opacity: 0.26,
        }),
      );
    }
  }

  // 维度轴与类别带
  dimensions.forEach((dimension, d) => {
    const x = plot.x + step * d;
    let cursor = 0;
    for (const category of dimension.categories) {
      const height = category.value * plot.height;
      parts.push(
        renderSurface({
          path: shapePath('rect', 18, Math.max(2, height), options.seed + d * 3, options.isHandDrawn, 3),
          x: x - 9,
          y: plot.y + cursor * plot.height,
          fill: ctx.color(d % 6),
          opacity: 0.85,
        }),
        renderTextBlock({
          lines: [category.label],
          x: x + 14,
          y: plot.y + cursor * plot.height + 14,
          fontSize: FONT.axisLabel,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'start',
        }),
      );
      cursor += category.value;
    }
    parts.push(
      renderTextBlock({
        lines: [dimension.header],
        x,
        y: plot.y - 18,
        fontSize: FONT.archGroupTitle,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const parallelSetsDefinition: ChartDefinition<'ParallelSets'> = {
  type: 'ParallelSets',
  name: '平行集图',
  use: '多维分类分布、用户路径分群、维度组合',
  fields: 'tableData 的 headers 为维度名，rows 为样本的类别取值',
  dataShape: 'table',
  render,
};
