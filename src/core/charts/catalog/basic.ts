import { processDefinition } from '../process.js';
import { cycleDefinition } from '../cycle.js';
import { pyramidDefinition } from '../pyramid.js';
import { timelineDefinition } from '../timeline.js';
import { tableDefinition } from '../table.js';
import { barDefinition } from '../bar.js';
import { lineDefinition } from '../line.js';
import { areaDefinition } from '../area.js';
import { scatterDefinition } from '../scatter.js';
import { bubbleDefinition } from '../bubble.js';
import { lollipopDefinition } from '../lollipop.js';
import { groupedBarDefinition } from '../grouped-bar.js';
import { waterfallDefinition } from '../waterfall.js';
import { histogramDefinition } from '../histogram.js';
import { boxPlotDefinition } from '../box-plot.js';
import { radarDefinition } from '../radar.js';
import { funnelDefinition } from '../funnel.js';
import { heatmapDefinition } from '../heatmap.js';
import { paretoDefinition } from '../pareto.js';
import { stepLineDefinition } from '../step-line.js';

/** 基础与统计：20 种。 */
export const BasicDefinitions = [
  processDefinition,
  cycleDefinition,
  pyramidDefinition,
  timelineDefinition,
  tableDefinition,
  barDefinition,
  lineDefinition,
  areaDefinition,
  scatterDefinition,
  bubbleDefinition,
  lollipopDefinition,
  groupedBarDefinition,
  waterfallDefinition,
  histogramDefinition,
  boxPlotDefinition,
  radarDefinition,
  funnelDefinition,
  heatmapDefinition,
  paretoDefinition,
  stepLineDefinition,
] as const;
