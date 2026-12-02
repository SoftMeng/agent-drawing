import type { ChartDefinition } from '../definition.js';
import { classDiagramDefinition } from '../class-diagram.js';
import { objectDiagramDefinition } from '../object-diagram.js';
import { componentDiagramDefinition } from '../component-diagram.js';
import { deploymentDiagramDefinition } from '../deployment-diagram.js';
import { packageDiagramDefinition } from '../package-diagram.js';
import { activityDiagramDefinition } from '../activity-diagram.js';
import { useCaseDiagramDefinition } from '../use-case-diagram.js';
import { dataFlowDiagramDefinition } from '../data-flow-diagram.js';
import { c4ContextDiagramDefinition } from '../c4-context-diagram.js';
import { blockDiagramDefinition } from '../block-diagram.js';

/** UML 与软件建模：10 种。 */
export const UmlDefinitions = [
  classDiagramDefinition,
  objectDiagramDefinition,
  componentDiagramDefinition,
  deploymentDiagramDefinition,
  packageDiagramDefinition,
  activityDiagramDefinition,
  useCaseDiagramDefinition,
  dataFlowDiagramDefinition,
  c4ContextDiagramDefinition,
  blockDiagramDefinition,
] as const;
