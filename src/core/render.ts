import type { DiagramData } from './types.js';
import { resolveRenderOptions } from './render-options.js';
import { createChartContext } from './charts/context.js';
import { renderChart } from './charts/registry.js';
import { svgDocument } from './primitives/document.js';
import { arrowDefs } from './primitives/connector.js';
import { DIAGRAM } from './theme/diagram.js';
import { Rng } from './util/rng.js';
import { normalizeDetailed } from './normalize.js';
import type { RepairLog } from './repair.js';

/** 纯函数：结构化数据 → SVG。无 IO、无随机源副作用，同输入同输出。 */
export function renderDiagram(data: DiagramData, options: Parameters<typeof resolveRenderOptions>[0]): string {
  return renderDiagramDetailed(data, options).svg;
}

/** 带修复计数的渲染：改了什么一并算数。 */
export function renderDiagramDetailed(
  data: DiagramData,
  options: Parameters<typeof resolveRenderOptions>[0],
): { svg: string; repairs: RepairLog } {
  const resolved = resolveRenderOptions(options);
  const { data: normalized, repairs } = normalizeDetailed(data, resolved.type);
  const ctx = createChartContext(normalized, resolved, new Rng(resolved.seed));

  const body = renderChart(ctx);
  const defs = [resolved.svgDefs, arrowDefs(resolved.theme.primaryColor, DIAGRAM.connector)]
    .filter(Boolean)
    .join('');

  const svg = svgDocument(
    {
      width: resolved.width,
      height: resolved.height,
      background: resolved.transparent ? 'none' : resolved.theme.backgroundColor,
      title: normalized.title,
    },
    body,
    defs,
  );

  return { svg, repairs };
}
