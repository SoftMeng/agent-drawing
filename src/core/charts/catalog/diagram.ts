import { vennDefinition } from '../venn.js';
import { bumpChartDefinition } from '../bump-chart.js';
import { stackedBarPercentDefinition } from '../stacked-bar-percent.js';
import { alluvialDefinition } from '../alluvial.js';
import { cumulativeAreaDefinition } from '../cumulative-area.js';
import { confusionMatrixDefinition } from '../confusion-matrix.js';
import { burndownDefinition } from '../burndown.js';
import { klineDefinition } from '../kline.js';
import { rangeBarDefinition } from '../range-bar.js';
import { compareCardsDefinition } from '../compare-cards.js';
import { priorityMatrixDefinition } from '../priority-matrix.js';
import { dependencyGraphDefinition } from '../dependency-graph.js';
import { milestoneDefinition } from '../milestone.js';
import { honeycombDefinition } from '../honeycomb.js';
import { correlationMatrixDefinition } from '../correlation-matrix.js';
import { divergingBarDefinition } from '../diverging-bar.js';
import { goalBoardDefinition } from '../goal-board.js';
import { bulletChartDefinition } from '../bullet-chart.js';
import { dotPlotDefinition } from '../dot-plot.js';
import { marimekkoDefinition } from '../marimekko.js';

/** 图与流程：20 种。 */
export const DiagramDefinitions = [
  vennDefinition,
  bumpChartDefinition,
  stackedBarPercentDefinition,
  alluvialDefinition,
  cumulativeAreaDefinition,
  confusionMatrixDefinition,
  burndownDefinition,
  klineDefinition,
  rangeBarDefinition,
  compareCardsDefinition,
  priorityMatrixDefinition,
  dependencyGraphDefinition,
  milestoneDefinition,
  honeycombDefinition,
  correlationMatrixDefinition,
  divergingBarDefinition,
  goalBoardDefinition,
  bulletChartDefinition,
  dotPlotDefinition,
  marimekkoDefinition,
] as const;
