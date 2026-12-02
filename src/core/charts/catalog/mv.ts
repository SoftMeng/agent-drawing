import type { ChartDefinition } from '../definition.js';
import { parallelCoordinatesDefinition } from '../parallel-coordinates.js';
import { parallelSetsDefinition } from '../parallel-sets.js';
import { scatterMatrixDefinition } from '../scatter-matrix.js';
import { smallMultiplesDefinition } from '../small-multiples.js';
import { ternaryPlotDefinition } from '../ternary-plot.js';
import { andrewsPlotDefinition } from '../andrews-plot.js';
import { glyphPlotDefinition } from '../glyph-plot.js';
import { biplotDefinition } from '../biplot.js';
import { bubbleLegendDefinition } from '../bubble-legend.js';
import { profileChartDefinition } from '../profile-chart.js';

/** 多维与高维：10 种。 */
export const MvDefinitions = [
  parallelCoordinatesDefinition,
  parallelSetsDefinition,
  scatterMatrixDefinition,
  smallMultiplesDefinition,
  ternaryPlotDefinition,
  andrewsPlotDefinition,
  glyphPlotDefinition,
  biplotDefinition,
  bubbleLegendDefinition,
  profileChartDefinition,
] as const;
