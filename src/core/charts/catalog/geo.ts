import type { ChartDefinition } from '../definition.js';
import { routeMapDefinition } from '../route-map.js';
import { contourPlotDefinition } from '../contour-plot.js';
import { terrainProfileDefinition } from '../terrain-profile.js';
import { flowMapDefinition } from '../flow-map.js';
import { coverageMapDefinition } from '../coverage-map.js';
import { floorPlanDefinition } from '../floor-plan.js';
import { sitePlanDefinition } from '../site-plan.js';
import { journeyLineDefinition } from '../journey-line.js';
import { zoneChoroplethDefinition } from '../zone-choropleth.js';
import { elevationBandDefinition } from '../elevation-band.js';

/** 地理与空间：10 种。 */
export const GeoDefinitions = [
  routeMapDefinition,
  contourPlotDefinition,
  terrainProfileDefinition,
  flowMapDefinition,
  coverageMapDefinition,
  floorPlanDefinition,
  sitePlanDefinition,
  journeyLineDefinition,
  zoneChoroplethDefinition,
  elevationBandDefinition,
] as const;
