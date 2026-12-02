import { burnupDefinition } from '../burnup.js';
import { cumulativeFlowDefinition } from '../cumulative-flow.js';
import { throughputChartDefinition } from '../throughput-chart.js';
import { cycleTimeScatterDefinition } from '../cycle-time-scatter.js';
import { durationChartDefinition } from '../duration-chart.js';
import { activityStripDefinition } from '../activity-strip.js';
import { seasonalityHeatmapDefinition } from '../seasonality-heatmap.js';
import { releaseTimelineDefinition } from '../release-timeline.js';
import { timeBudgetDefinition } from '../time-budget.js';
import { waitTimeChartDefinition } from '../wait-time-chart.js';
import { circlePackingDefinition } from '../circle-packing.js';
import { indentedTreeDefinition } from '../indented-tree.js';
import { treeTableDefinition } from '../tree-table.js';
import { treeCompareDefinition } from '../tree-compare.js';
import { treemapCompareDefinition } from '../treemap-compare.js';
import { nestedOutlineDefinition } from '../nested-outline.js';
import { depthHistogramDefinition } from '../depth-histogram.js';
import { branchBalanceDefinition } from '../branch-balance.js';
import { hierarchicalFlowDefinition } from '../hierarchical-flow.js';
import { ancestorPathDefinition } from '../ancestor-path.js';

/** 时间与计划：20 种。 */
export const TimeDefinitions = [
  burnupDefinition,
  cumulativeFlowDefinition,
  throughputChartDefinition,
  cycleTimeScatterDefinition,
  durationChartDefinition,
  activityStripDefinition,
  seasonalityHeatmapDefinition,
  releaseTimelineDefinition,
  timeBudgetDefinition,
  waitTimeChartDefinition,
  circlePackingDefinition,
  indentedTreeDefinition,
  treeTableDefinition,
  treeCompareDefinition,
  treemapCompareDefinition,
  nestedOutlineDefinition,
  depthHistogramDefinition,
  branchBalanceDefinition,
  hierarchicalFlowDefinition,
  ancestorPathDefinition,
] as const;
