import type { ChartDefinition } from '../definition.js';
import { volumeBarsDefinition } from '../volume-bars.js';
import { depthChartDefinition } from '../depth-chart.js';
import { equityCurveDefinition } from '../equity-curve.js';
import { drawdownCurveDefinition } from '../drawdown-curve.js';
import { payoffDiagramDefinition } from '../payoff-diagram.js';
import { forecastBandDefinition } from '../forecast-band.js';
import { riskReturnScatterDefinition } from '../risk-return-scatter.js';
import { portfolioAllocationDefinition } from '../portfolio-allocation.js';
import { yieldCurveDefinition } from '../yield-curve.js';
import { orderBookDepthDefinition } from '../order-book-depth.js';

/** 金融行情：10 种。 */
export const FinanceDefinitions = [
  volumeBarsDefinition,
  depthChartDefinition,
  equityCurveDefinition,
  drawdownCurveDefinition,
  payoffDiagramDefinition,
  forecastBandDefinition,
  riskReturnScatterDefinition,
  portfolioAllocationDefinition,
  yieldCurveDefinition,
  orderBookDepthDefinition,
] as const;
