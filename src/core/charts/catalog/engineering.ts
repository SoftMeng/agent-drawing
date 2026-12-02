import type { ChartDefinition } from '../definition.js';
import { pipelineFlowDefinition } from '../pipeline-flow.js';
import { deploymentTopologyDefinition } from '../deployment-topology.js';
import { incidentTimelineDefinition } from '../incident-timeline.js';
import { sloDashboardDefinition } from '../slo-dashboard.js';
import { errorBudgetDefinition } from '../error-budget.js';
import { capacityPlanDefinition } from '../capacity-plan.js';
import { serviceMeshDefinition } from '../service-mesh.js';
import { envMatrixDefinition } from '../env-matrix.js';
import { changeHeatmapDefinition } from '../change-heatmap.js';
import { dependencyDepthDefinition } from '../dependency-depth.js';

/** engineering：10 种。 */
export const EngineeringDefinitions = [
  pipelineFlowDefinition,
  deploymentTopologyDefinition,
  incidentTimelineDefinition,
  sloDashboardDefinition,
  errorBudgetDefinition,
  capacityPlanDefinition,
  serviceMeshDefinition,
  envMatrixDefinition,
  changeHeatmapDefinition,
  dependencyDepthDefinition,
] as const;
