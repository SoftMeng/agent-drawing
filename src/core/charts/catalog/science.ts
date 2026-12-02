import type { ChartDefinition } from '../definition.js';
import { qqPlotDefinition } from '../qq-plot.js';
import { residualPlotDefinition } from '../residual-plot.js';
import { regressionScatterDefinition } from '../regression-scatter.js';
import { controlChartDefinition } from '../control-chart.js';
import { spectralPlotDefinition } from '../spectral-plot.js';
import { marginalHistogramDefinition } from '../marginal-histogram.js';
import { contourDensityDefinition } from '../contour-density.js';
import { powerCurveDefinition } from '../power-curve.js';
import { rocCurveDefinition } from '../roc-curve.js';
import { precisionRecallDefinition } from '../precision-recall.js';

/** science：10 种。 */
export const ScienceDefinitions = [
  qqPlotDefinition,
  residualPlotDefinition,
  regressionScatterDefinition,
  controlChartDefinition,
  spectralPlotDefinition,
  marginalHistogramDefinition,
  contourDensityDefinition,
  powerCurveDefinition,
  rocCurveDefinition,
  precisionRecallDefinition,
] as const;
