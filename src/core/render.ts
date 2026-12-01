import type { DiagramData } from './types.js';
import { resolveRenderOptions } from './render-options.js';
import { createChartContext } from './charts/context.js';
import { renderChart } from './charts/registry.js';
import { svgDocument } from './primitives/document.js';
import { arrowDefs } from './primitives/connector.js';
import { DIAGRAM } from './theme/diagram.js';
import { Rng } from './util/rng.js';
import { normalizeData } from './normalize.js';

/** 纯函数：结构化数据 → SVG。无 IO、无随机源副作用，同输入同输出。 */
export function renderDiagram(data: DiagramData, options: Parameters<typeof resolveRenderOptions>[0]): string {
  const resolved = resolveRenderOptions(options);
  const normalized = normalizeData(data, resolved.type);
  const ctx = createChartContext(normalized, resolved, new Rng(resolved.seed));

  const body = renderChart(ctx);
  const defs = [resolved.svgDefs, arrowDefs(resolved.theme.primaryColor, DIAGRAM.connector)]
    .filter(Boolean)
    .join('');

  return svgDocument(
    {
      width: resolved.width,
      height: resolved.height,
      background: resolved.transparent ? 'none' : resolved.theme.backgroundColor,
      title: normalized.title,
    },
    body,
    defs,
  );
}
