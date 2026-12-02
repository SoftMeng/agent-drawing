import { polarAreaDefinition } from '../polar-area.js';
import { radialStackedBarDefinition } from '../radial-stacked-bar.js';
import { radialLineDefinition } from '../radial-line.js';
import { windmillDefinition } from '../windmill.js';
import { pinwheelDefinition } from '../pinwheel.js';
import { spiralChartDefinition } from '../spiral-chart.js';
import { clockChartDefinition } from '../clock-chart.js';
import { radialProgressDefinition } from '../radial-progress.js';
import { gaugeMultiDefinition } from '../gauge-multi.js';
import { semiGaugeDefinition } from '../semi-gauge.js';
import { sankeyCircularDefinition } from '../sankey-circular.js';
import { flowStreamDefinition } from '../flow-stream.js';
import { stageFlowDefinition } from '../stage-flow.js';
import { riverFlowDefinition } from '../river-flow.js';
import { gradientFlowDefinition } from '../gradient-flow.js';
import { sankeyCompareDefinition } from '../sankey-compare.js';
import { flowRibbonDefinition } from '../flow-ribbon.js';
import { arcFlowDefinition } from '../arc-flow.js';
import { streamGraphDefinition } from '../stream-graph.js';
import { transitFlowDefinition } from '../transit-flow.js';

/** 极坐标与流：20 种。 */
export const PolarDefinitions = [
  polarAreaDefinition,
  radialStackedBarDefinition,
  radialLineDefinition,
  windmillDefinition,
  pinwheelDefinition,
  spiralChartDefinition,
  clockChartDefinition,
  radialProgressDefinition,
  gaugeMultiDefinition,
  semiGaugeDefinition,
  sankeyCircularDefinition,
  flowStreamDefinition,
  stageFlowDefinition,
  riverFlowDefinition,
  gradientFlowDefinition,
  sankeyCompareDefinition,
  flowRibbonDefinition,
  arcFlowDefinition,
  streamGraphDefinition,
  transitFlowDefinition,
] as const;
