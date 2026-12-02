import { gaugeDefinition } from '../gauge.js';
import { slopeChartDefinition } from '../slope-chart.js';
import { pieDefinition } from '../pie.js';
import { donutDefinition } from '../donut.js';
import { roseDefinition } from '../rose.js';
import { wheelDefinition } from '../wheel.js';
import { flowerDefinition } from '../flower.js';
import { fanDefinition } from '../fan.js';
import { universalDefinition } from '../universal.js';
import { architectureDefinition } from '../architecture.js';
import { orgChartDefinition } from '../org-chart.js';
import { treemapDefinition } from '../treemap.js';
import { sunburstDefinition } from '../sunburst.js';
import { treeHorizontalDefinition } from '../tree-horizontal.js';
import { mindMapDefinition } from '../mind-map.js';
import { dendrogramDefinition } from '../dendrogram.js';
import { icicleDefinition } from '../icicle.js';
import { bubbleHierarchyDefinition } from '../bubble-hierarchy.js';
import { kanbanDefinition } from '../kanban.js';
import { swimlaneDefinition } from '../swimlane.js';

/** 层次与树：20 种。 */
export const HierarchyDefinitions = [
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
] as const;
