import { beeswarmDefinition } from '../beeswarm.js';
import { ecdfDefinition } from '../ecdf.js';
import { ridgelineDefinition } from '../ridgeline.js';
import { raincloudDefinition } from '../raincloud.js';
import { boxPlotHorizontalDefinition } from '../box-plot-horizontal.js';
import { violinHorizontalDefinition } from '../violin-horizontal.js';
import { hexBinDefinition } from '../hex-bin.js';
import { rugPlotDefinition } from '../rug-plot.js';
import { confidenceIntervalDefinition } from '../confidence-interval.js';
import { areaRangeDefinition } from '../area-range.js';
import { forceGraphDefinition } from '../force-graph.js';
import { bipartiteGraphDefinition } from '../bipartite-graph.js';
import { metroMapDefinition } from '../metro-map.js';
import { radialTreeDefinition } from '../radial-tree.js';
import { clusterGraphDefinition } from '../cluster-graph.js';
import { influenceMapDefinition } from '../influence-map.js';
import { topicMapDefinition } from '../topic-map.js';
import { valueNetworkDefinition } from '../value-network.js';
import { linkStrengthDefinition } from '../link-strength.js';
import { neighborhoodGraphDefinition } from '../neighborhood-graph.js';

/** 分布与统计：20 种。 */
export const StatsDefinitions = [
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
] as const;
