import { mosaicPlotDefinition } from '../mosaic-plot.js';
import { cohortMatrixDefinition } from '../cohort-matrix.js';
import { heatTableDefinition } from '../heat-table.js';
import { contingencyTableDefinition } from '../contingency-table.js';
import { matrixDiffDefinition } from '../matrix-diff.js';
import { bubbleMatrixDefinition } from '../bubble-matrix.js';
import { pairMatrixDefinition } from '../pair-matrix.js';
import { calendarCompareDefinition } from '../calendar-compare.js';
import { densityMatrixDefinition } from '../density-matrix.js';
import { gridMapDefinition } from '../grid-map.js';
import { statTilesDefinition } from '../stat-tiles.js';
import { checklistDefinition } from '../checklist.js';
import { stepCardsDefinition } from '../step-cards.js';
import { teamRosterDefinition } from '../team-roster.js';
import { contactCardDefinition } from '../contact-card.js';
import { quoteWallDefinition } from '../quote-wall.js';
import { pricingTableDefinition } from '../pricing-table.js';
import { featureCompareDefinition } from '../feature-compare.js';
import { specSheetDefinition } from '../spec-sheet.js';
import { versionMatrixDefinition } from '../version-matrix.js';

/** 网络与关系：20 种。 */
export const NetworkDefinitions = [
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
] as const;
