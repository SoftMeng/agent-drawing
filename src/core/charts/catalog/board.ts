import { swotDefinition } from '../swot.js';
import { arcDiagramDefinition } from '../arc-diagram.js';
import { sequenceDiagramDefinition } from '../sequence-diagram.js';
import { sankeyDefinition } from '../sankey.js';
import { violinDefinition } from '../violin.js';
import { dumbbellDefinition } from '../dumbbell.js';
import { tornadoDefinition } from '../tornado.js';
import { waffleDefinition } from '../waffle.js';
import { kpiCardDefinition } from '../kpi-card.js';
import { progressRingDefinition } from '../progress-ring.js';
import { prosConsDefinition } from '../pros-cons.js';
import { pestDefinition } from '../pest.js';
import { stateMachineDefinition } from '../state-machine.js';
import { erDiagramDefinition } from '../er-diagram.js';
import { networkTopologyDefinition } from '../network-topology.js';
import { quoteCardDefinition } from '../quote-card.js';
import { decisionTreeDefinition } from '../decision-tree.js';
import { featureGridDefinition } from '../feature-grid.js';
import { businessModelCanvasDefinition } from '../business-model-canvas.js';
import { radialBarDefinition } from '../radial-bar.js';

/** 看板与矩阵：20 种。 */
export const BoardDefinitions = [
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
] as const;
