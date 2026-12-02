import { contentArea } from '../design/tokens.js';
import { isEmphasized, mergeLayout } from '../layout/resolve.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { metricsFor } from '../text/metrics.js';
import { cycle } from '../util/array.js';
import { Rng } from '../util/rng.js';
import { renderTitle } from '../primitives/title.js';
import type { ChartContext } from './definition.js';
import type { DiagramData } from '../types.js';
import type { ResolvedRenderOptions } from '../render-options.js';

export function createChartContext(data: DiagramData, options: ResolvedRenderOptions, rng: Rng): ChartContext {
  const hints = mergeLayout(data.layout, options.layout) ?? {};
  const area = contentArea(options.width, options.height, options.border);

  return {
    data,
    options,
    hints,
    rng,
    area,
    center: { x: area.x + area.width / 2, y: area.y + area.height / 2 },
    marker: options.isHandDrawn ? 'sketch' : 'clean',
    metrics: metricsFor(options.font.id),
    color: (index: number) => cycle(options.palette, index),
    ink: (fill: string) => readableText(fill, DIAGRAM.cardInk, DIAGRAM.markInk),
    emphasized: (id: string) => isEmphasized(hints, id),
    title: () =>
      options.showTitle
        ? renderTitle({
            title: data.title,
            width: options.width,
            theme: options.theme,
            font: options.font,
            handDrawn: options.isHandDrawn,
          })
        : '',
  };
}
