import type { ChartDefinition } from '../definition.js';
import { requirementDiagramDefinition } from '../requirement-diagram.js';
import { portfolioBoardDefinition } from '../portfolio-board.js';
import { okrChartDefinition } from '../okr-chart.js';
import { capacityMatrixDefinition } from '../capacity-matrix.js';
import { nowNextLaterDefinition } from '../now-next-later.js';
import { impactEffortGridDefinition } from '../impact-effort-grid.js';
import { roadmapSwimlaneDefinition } from '../roadmap-swimlane.js';
import { dependencyChainDefinition } from '../dependency-chain.js';
import { milestoneTrackerDefinition } from '../milestone-tracker.js';
import { scenarioTreeDefinition } from '../scenario-tree.js';

/** planning：10 种。 */
export const PlanningDefinitions = [
  requirementDiagramDefinition,
  portfolioBoardDefinition,
  okrChartDefinition,
  capacityMatrixDefinition,
  nowNextLaterDefinition,
  impactEffortGridDefinition,
  roadmapSwimlaneDefinition,
  dependencyChainDefinition,
  milestoneTrackerDefinition,
  scenarioTreeDefinition,
] as const;
