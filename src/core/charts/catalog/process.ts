import type { ChartDefinition } from '../definition.js';
import { bpmnFlowDefinition } from '../bpmn-flow.js';
import { userJourneyDefinition } from '../user-journey.js';
import { serviceBlueprintDefinition } from '../service-blueprint.js';
import { sipocDiagramDefinition } from '../sipoc-diagram.js';
import { raciMatrixDefinition } from '../raci-matrix.js';
import { valueStreamMapDefinition } from '../value-stream-map.js';
import { bracketMapDefinition } from '../bracket-map.js';
import { storyBoardDefinition } from '../story-board.js';
import { integrationPlanDefinition } from '../integration-plan.js';
import { decisionTableDefinition } from '../decision-table.js';

/** 流程方法论：10 种。 */
export const ProcessDefinitions = [
  bpmnFlowDefinition,
  userJourneyDefinition,
  serviceBlueprintDefinition,
  sipocDiagramDefinition,
  raciMatrixDefinition,
  valueStreamMapDefinition,
  bracketMapDefinition,
  storyBoardDefinition,
  integrationPlanDefinition,
  decisionTableDefinition,
] as const;
