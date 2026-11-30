import type { ChartContext, ChartDefinition, DataShape } from './definition.js';
import { processDefinition } from './process.js';
import { cycleDefinition } from './cycle.js';
import { pyramidDefinition } from './pyramid.js';
import { timelineDefinition } from './timeline.js';
import { tableDefinition } from './table.js';
import { barDefinition } from './bar.js';
import { lineDefinition } from './line.js';
import { areaDefinition } from './area.js';
import { scatterDefinition } from './scatter.js';
import { bubbleDefinition } from './bubble.js';
import { lollipopDefinition } from './lollipop.js';
import { groupedBarDefinition } from './grouped-bar.js';
import { waterfallDefinition } from './waterfall.js';
import { histogramDefinition } from './histogram.js';
import { boxPlotDefinition } from './box-plot.js';
import { radarDefinition } from './radar.js';
import { funnelDefinition } from './funnel.js';
import { heatmapDefinition } from './heatmap.js';
import { paretoDefinition } from './pareto.js';
import { stepLineDefinition } from './step-line.js';
import { gaugeDefinition } from './gauge.js';
import { slopeChartDefinition } from './slope-chart.js';
import { pieDefinition } from './pie.js';
import { donutDefinition } from './donut.js';
import { roseDefinition } from './rose.js';
import { wheelDefinition } from './wheel.js';
import { flowerDefinition } from './flower.js';
import { fanDefinition } from './fan.js';
import { universalDefinition } from './universal.js';
import { architectureDefinition } from './architecture.js';
import { orgChartDefinition } from './org-chart.js';
import { treemapDefinition } from './treemap.js';
import { sunburstDefinition } from './sunburst.js';
import { treeHorizontalDefinition } from './tree-horizontal.js';
import { mindMapDefinition } from './mind-map.js';
import { dendrogramDefinition } from './dendrogram.js';
import { icicleDefinition } from './icicle.js';
import { bubbleHierarchyDefinition } from './bubble-hierarchy.js';
import { kanbanDefinition } from './kanban.js';
import { swimlaneDefinition } from './swimlane.js';
import { swotDefinition } from './swot.js';
import { arcDiagramDefinition } from './arc-diagram.js';
import { sequenceDiagramDefinition } from './sequence-diagram.js';
import { sankeyDefinition } from './sankey.js';
import { violinDefinition } from './violin.js';
import { dumbbellDefinition } from './dumbbell.js';
import { tornadoDefinition } from './tornado.js';
import { waffleDefinition } from './waffle.js';
import { kpiCardDefinition } from './kpi-card.js';
import { progressRingDefinition } from './progress-ring.js';
import { prosConsDefinition } from './pros-cons.js';
import { pestDefinition } from './pest.js';
import { stateMachineDefinition } from './state-machine.js';
import { erDiagramDefinition } from './er-diagram.js';
import { networkTopologyDefinition } from './network-topology.js';
import { quoteCardDefinition } from './quote-card.js';
import { decisionTreeDefinition } from './decision-tree.js';
import { featureGridDefinition } from './feature-grid.js';
import { businessModelCanvasDefinition } from './business-model-canvas.js';
import { radialBarDefinition } from './radial-bar.js';
import { chordDefinition } from './chord.js';
import { stripPlotDefinition } from './strip-plot.js';
import { populationPyramidDefinition } from './population-pyramid.js';
import { ganttDefinition } from './gantt.js';
import { roadmapDefinition } from './roadmap.js';
import { networkMatrixDefinition } from './network-matrix.js';
import { stackAreaDefinition } from './stack-area.js';
import { timelineVerticalDefinition } from './timeline-vertical.js';
import { multiLineDefinition } from './multi-line.js';
import { multiRadarDefinition } from './multi-radar.js';
import { progressListDefinition } from './progress-list.js';
import { sparklineDefinition } from './sparkline.js';
import { quadrantDefinition } from './quadrant.js';
import { bubbleScatterDefinition } from './bubble-scatter.js';
import { stackedBarDefinition } from './stacked-bar.js';
import { stackedBarHorizontalDefinition } from './stacked-bar-horizontal.js';
import { calendarHeatmapDefinition } from './calendar-heatmap.js';
import { dualAxisDefinition } from './dual-axis.js';
import { benchmarkDefinition } from './benchmark.js';
import { fishboneDefinition } from './fishbone.js';
import { vennDefinition } from './venn.js';
import { bumpChartDefinition } from './bump-chart.js';
import { stackedBarPercentDefinition } from './stacked-bar-percent.js';
import { alluvialDefinition } from './alluvial.js';
import { cumulativeAreaDefinition } from './cumulative-area.js';
import { confusionMatrixDefinition } from './confusion-matrix.js';
import { burndownDefinition } from './burndown.js';
import { klineDefinition } from './kline.js';
import { rangeBarDefinition } from './range-bar.js';
import { compareCardsDefinition } from './compare-cards.js';
import { priorityMatrixDefinition } from './priority-matrix.js';
import { dependencyGraphDefinition } from './dependency-graph.js';
import { milestoneDefinition } from './milestone.js';
import { honeycombDefinition } from './honeycomb.js';
import { correlationMatrixDefinition } from './correlation-matrix.js';
import { divergingBarDefinition } from './diverging-bar.js';
import { goalBoardDefinition } from './goal-board.js';
import { bulletChartDefinition } from './bullet-chart.js';
import { dotPlotDefinition } from './dot-plot.js';
import { marimekkoDefinition } from './marimekko.js';
import { beeswarmDefinition } from './beeswarm.js';
import { ecdfDefinition } from './ecdf.js';
import { ridgelineDefinition } from './ridgeline.js';
import { raincloudDefinition } from './raincloud.js';
import { boxPlotHorizontalDefinition } from './box-plot-horizontal.js';
import { violinHorizontalDefinition } from './violin-horizontal.js';
import { hexBinDefinition } from './hex-bin.js';
import { rugPlotDefinition } from './rug-plot.js';
import { confidenceIntervalDefinition } from './confidence-interval.js';
import { areaRangeDefinition } from './area-range.js';
import { forceGraphDefinition } from './force-graph.js';
import { bipartiteGraphDefinition } from './bipartite-graph.js';
import { metroMapDefinition } from './metro-map.js';
import { radialTreeDefinition } from './radial-tree.js';
import { clusterGraphDefinition } from './cluster-graph.js';
import { influenceMapDefinition } from './influence-map.js';
import { topicMapDefinition } from './topic-map.js';
import { valueNetworkDefinition } from './value-network.js';
import { linkStrengthDefinition } from './link-strength.js';
import { neighborhoodGraphDefinition } from './neighborhood-graph.js';
import { burnupDefinition } from './burnup.js';
import { cumulativeFlowDefinition } from './cumulative-flow.js';
import { throughputChartDefinition } from './throughput-chart.js';
import { cycleTimeScatterDefinition } from './cycle-time-scatter.js';
import { durationChartDefinition } from './duration-chart.js';
import { activityStripDefinition } from './activity-strip.js';
import { seasonalityHeatmapDefinition } from './seasonality-heatmap.js';
import { releaseTimelineDefinition } from './release-timeline.js';
import { timeBudgetDefinition } from './time-budget.js';
import { waitTimeChartDefinition } from './wait-time-chart.js';
import { circlePackingDefinition } from './circle-packing.js';
import { indentedTreeDefinition } from './indented-tree.js';
import { treeTableDefinition } from './tree-table.js';
import { treeCompareDefinition } from './tree-compare.js';
import { treemapCompareDefinition } from './treemap-compare.js';
import { nestedOutlineDefinition } from './nested-outline.js';
import { depthHistogramDefinition } from './depth-histogram.js';
import { branchBalanceDefinition } from './branch-balance.js';
import { hierarchicalFlowDefinition } from './hierarchical-flow.js';
import { ancestorPathDefinition } from './ancestor-path.js';
import { mosaicPlotDefinition } from './mosaic-plot.js';
import { cohortMatrixDefinition } from './cohort-matrix.js';
import { heatTableDefinition } from './heat-table.js';
import { contingencyTableDefinition } from './contingency-table.js';
import { matrixDiffDefinition } from './matrix-diff.js';
import { bubbleMatrixDefinition } from './bubble-matrix.js';
import { pairMatrixDefinition } from './pair-matrix.js';
import { calendarCompareDefinition } from './calendar-compare.js';
import { densityMatrixDefinition } from './density-matrix.js';
import { gridMapDefinition } from './grid-map.js';
import { statTilesDefinition } from './stat-tiles.js';
import { checklistDefinition } from './checklist.js';
import { stepCardsDefinition } from './step-cards.js';
import { teamRosterDefinition } from './team-roster.js';
import { contactCardDefinition } from './contact-card.js';
import { quoteWallDefinition } from './quote-wall.js';
import { pricingTableDefinition } from './pricing-table.js';
import { featureCompareDefinition } from './feature-compare.js';
import { specSheetDefinition } from './spec-sheet.js';
import { versionMatrixDefinition } from './version-matrix.js';
import { polarAreaDefinition } from './polar-area.js';
import { radialStackedBarDefinition } from './radial-stacked-bar.js';
import { radialLineDefinition } from './radial-line.js';
import { windmillDefinition } from './windmill.js';
import { pinwheelDefinition } from './pinwheel.js';
import { spiralChartDefinition } from './spiral-chart.js';
import { clockChartDefinition } from './clock-chart.js';
import { radialProgressDefinition } from './radial-progress.js';
import { gaugeMultiDefinition } from './gauge-multi.js';
import { semiGaugeDefinition } from './semi-gauge.js';
import { sankeyCircularDefinition } from './sankey-circular.js';
import { flowStreamDefinition } from './flow-stream.js';
import { stageFlowDefinition } from './stage-flow.js';
import { riverFlowDefinition } from './river-flow.js';
import { gradientFlowDefinition } from './gradient-flow.js';
import { sankeyCompareDefinition } from './sankey-compare.js';
import { flowRibbonDefinition } from './flow-ribbon.js';
import { arcFlowDefinition } from './arc-flow.js';
import { streamGraphDefinition } from './stream-graph.js';
import { transitFlowDefinition } from './transit-flow.js';
import { wordCloudDefinition } from './word-cloud.js';
import { tagCloudDefinition } from './tag-cloud.js';
import { keywordMapDefinition } from './keyword-map.js';
import { sentimentStripDefinition } from './sentiment-strip.js';
import { termCompareDefinition } from './term-compare.js';
import { conceptMapDefinition } from './concept-map.js';
import { affinityMapDefinition } from './affinity-map.js';
import { highlightCardDefinition } from './highlight-card.js';
import { narrativeArcDefinition } from './narrative-arc.js';
import { topicDriftDefinition } from './topic-drift.js';
import { retentionCurveDefinition } from './retention-curve.js';
import { cohortCurveDefinition } from './cohort-curve.js';
import { revenueBridgeDefinition } from './revenue-bridge.js';
import { funnelCompareDefinition } from './funnel-compare.js';
import { unitEconomicsDefinition } from './unit-economics.js';
import { pricingLadderDefinition } from './pricing-ladder.js';
import { churnWaterfallDefinition } from './churn-waterfall.js';
import { growthStageDefinition } from './growth-stage.js';
import { marketShareDefinition } from './market-share.js';
import { kpiScorecardDefinition } from './kpi-scorecard.js';

/**
 * 图表类型的事实源。
 * 类型清单、目录、AI 提示词、MCP/CLI 枚举全部从这里派生 —— 新增类型只需加一个文件。
 */
export const CHART_DEFINITIONS = [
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
  gaugeDefinition,
  slopeChartDefinition,
  pieDefinition,
  donutDefinition,
  roseDefinition,
  wheelDefinition,
  flowerDefinition,
  fanDefinition,
  universalDefinition,
  architectureDefinition,
  orgChartDefinition,
  treemapDefinition,
  sunburstDefinition,
  treeHorizontalDefinition,
  mindMapDefinition,
  dendrogramDefinition,
  icicleDefinition,
  bubbleHierarchyDefinition,
  kanbanDefinition,
  swimlaneDefinition,
  swotDefinition,
  arcDiagramDefinition,
  sequenceDiagramDefinition,
  sankeyDefinition,
  violinDefinition,
  dumbbellDefinition,
  tornadoDefinition,
  waffleDefinition,
  kpiCardDefinition,
  progressRingDefinition,
  prosConsDefinition,
  pestDefinition,
  stateMachineDefinition,
  erDiagramDefinition,
  networkTopologyDefinition,
  quoteCardDefinition,
  decisionTreeDefinition,
  featureGridDefinition,
  businessModelCanvasDefinition,
  radialBarDefinition,
  chordDefinition,
  stripPlotDefinition,
  populationPyramidDefinition,
  ganttDefinition,
  roadmapDefinition,
  networkMatrixDefinition,
  stackAreaDefinition,
  timelineVerticalDefinition,
  multiLineDefinition,
  multiRadarDefinition,
  progressListDefinition,
  sparklineDefinition,
  quadrantDefinition,
  bubbleScatterDefinition,
  stackedBarDefinition,
  stackedBarHorizontalDefinition,
  calendarHeatmapDefinition,
  dualAxisDefinition,
  benchmarkDefinition,
  fishboneDefinition,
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
  beeswarmDefinition,
  ecdfDefinition,
  ridgelineDefinition,
  raincloudDefinition,
  boxPlotHorizontalDefinition,
  violinHorizontalDefinition,
  hexBinDefinition,
  rugPlotDefinition,
  confidenceIntervalDefinition,
  areaRangeDefinition,
  forceGraphDefinition,
  bipartiteGraphDefinition,
  metroMapDefinition,
  radialTreeDefinition,
  clusterGraphDefinition,
  influenceMapDefinition,
  topicMapDefinition,
  valueNetworkDefinition,
  linkStrengthDefinition,
  neighborhoodGraphDefinition,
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
  mosaicPlotDefinition,
  cohortMatrixDefinition,
  heatTableDefinition,
  contingencyTableDefinition,
  matrixDiffDefinition,
  bubbleMatrixDefinition,
  pairMatrixDefinition,
  calendarCompareDefinition,
  densityMatrixDefinition,
  gridMapDefinition,
  statTilesDefinition,
  checklistDefinition,
  stepCardsDefinition,
  teamRosterDefinition,
  contactCardDefinition,
  quoteWallDefinition,
  pricingTableDefinition,
  featureCompareDefinition,
  specSheetDefinition,
  versionMatrixDefinition,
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
  wordCloudDefinition,
  tagCloudDefinition,
  keywordMapDefinition,
  sentimentStripDefinition,
  termCompareDefinition,
  conceptMapDefinition,
  affinityMapDefinition,
  highlightCardDefinition,
  narrativeArcDefinition,
  topicDriftDefinition,
  retentionCurveDefinition,
  cohortCurveDefinition,
  revenueBridgeDefinition,
  funnelCompareDefinition,
  unitEconomicsDefinition,
  pricingLadderDefinition,
  churnWaterfallDefinition,
  growthStageDefinition,
  marketShareDefinition,
  kpiScorecardDefinition,
] as const;

export type DiagramType = (typeof CHART_DEFINITIONS)[number]['type'];

export const DIAGRAM_TYPES = CHART_DEFINITIONS.map((definition) => definition.type) as DiagramType[];

export const CHARTS: Record<DiagramType, ChartDefinition['render']> = Object.fromEntries(
  CHART_DEFINITIONS.map((definition) => [definition.type, definition.render]),
) as Record<DiagramType, ChartDefinition['render']>;

export interface ChartCatalogEntry {
  type: DiagramType;
  name: string;
  use: string;
  fields: string;
  dataShape: DataShape;
}

export const CHART_CATALOG: ChartCatalogEntry[] = CHART_DEFINITIONS.map((definition) => ({
  type: definition.type,
  name: definition.name,
  use: definition.use,
  fields: definition.fields,
  dataShape: definition.dataShape,
}));

export function dataShapeOf(type: DiagramType): DataShape {
  return CHART_CATALOG.find((entry) => entry.type === type)?.dataShape ?? 'items';
}

export function renderChart(ctx: ChartContext): string {
  const renderer = CHARTS[ctx.options.type];
  if (!renderer) {
    throw new Error(`No renderer registered for type: ${ctx.options.type}`);
  }
  return renderer(ctx);
}
