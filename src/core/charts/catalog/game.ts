import type { ChartDefinition } from '../definition.js';
import { gameBoardDefinition } from '../game-board.js';
import { chessDiagramDefinition } from '../chess-diagram.js';
import { standingTableDefinition } from '../standing-table.js';
import { fixtureGridDefinition } from '../fixture-grid.js';
import { formTrendDefinition } from '../form-trend.js';
import { possessionBarDefinition } from '../possession-bar.js';
import { momentumChartDefinition } from '../momentum-chart.js';
import { shotChartDefinition } from '../shot-chart.js';
import { heatZoneDefinition } from '../heat-zone.js';
import { raceLapDefinition } from '../race-lap.js';

/** game：10 种。 */
export const GameDefinitions = [
  gameBoardDefinition,
  chessDiagramDefinition,
  standingTableDefinition,
  fixtureGridDefinition,
  formTrendDefinition,
  possessionBarDefinition,
  momentumChartDefinition,
  shotChartDefinition,
  heatZoneDefinition,
  raceLapDefinition,
] as const;
