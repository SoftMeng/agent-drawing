import type { ChartDefinition } from '../definition.js';
import { gitGraphDefinition } from '../git-graph.js';
import { releaseTrainDefinition } from '../release-train.js';
import { featureFlagsDefinition } from '../feature-flags.js';
import { changelogTimelineDefinition } from '../changelog-timeline.js';
import { codeCoverageDefinition } from '../code-coverage.js';
import { apiDependencyDefinition } from '../api-dependency.js';
import { techDebtMapDefinition } from '../tech-debt-map.js';
import { migrationPlanDefinition } from '../migration-plan.js';
import { perfBudgetDefinition } from '../perf-budget.js';
import { testPyramidDefinition } from '../test-pyramid.js';

/** versioning：10 种。 */
export const VersioningDefinitions = [
  gitGraphDefinition,
  releaseTrainDefinition,
  featureFlagsDefinition,
  changelogTimelineDefinition,
  codeCoverageDefinition,
  apiDependencyDefinition,
  techDebtMapDefinition,
  migrationPlanDefinition,
  perfBudgetDefinition,
  testPyramidDefinition,
] as const;
