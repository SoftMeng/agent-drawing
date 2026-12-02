import type { ChartDefinition } from '../definition.js';
import { supplyNetworkDefinition } from '../supply-network.js';
import { inventoryHeatmapDefinition } from '../inventory-heatmap.js';
import { shippingMatrixDefinition } from '../shipping-matrix.js';
import { leadTimeWaterfallDefinition } from '../lead-time-waterfall.js';
import { capacityBalanceDefinition } from '../capacity-balance.js';
import { warehouseLayoutDefinition } from '../warehouse-layout.js';
import { routeScheduleDefinition } from '../route-schedule.js';
import { fillRateChartDefinition } from '../fill-rate-chart.js';
import { bullwhipChartDefinition } from '../bullwhip-chart.js';
import { coldChainDefinition } from '../cold-chain.js';

/** supply-chain：10 种。 */
export const SupplyChainDefinitions = [
  supplyNetworkDefinition,
  inventoryHeatmapDefinition,
  shippingMatrixDefinition,
  leadTimeWaterfallDefinition,
  capacityBalanceDefinition,
  warehouseLayoutDefinition,
  routeScheduleDefinition,
  fillRateChartDefinition,
  bullwhipChartDefinition,
  coldChainDefinition,
] as const;
