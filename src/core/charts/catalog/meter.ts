import type { ChartDefinition } from '../definition.js';
import { liquidChartDefinition } from '../liquid-chart.js';
import { thermometerDefinition } from '../thermometer.js';
import { batteryChartDefinition } from '../battery-chart.js';
import { fuelGaugeDefinition } from '../fuel-gauge.js';
import { speedometerDefinition } from '../speedometer.js';
import { odometerChartDefinition } from '../odometer-chart.js';
import { pressureGaugeDefinition } from '../pressure-gauge.js';
import { humidityBarDefinition } from '../humidity-bar.js';
import { tankLevelDefinition } from '../tank-level.js';
import { loadBarDefinition } from '../load-bar.js';

/** meter：10 种。 */
export const MeterDefinitions = [
  liquidChartDefinition,
  thermometerDefinition,
  batteryChartDefinition,
  fuelGaugeDefinition,
  speedometerDefinition,
  odometerChartDefinition,
  pressureGaugeDefinition,
  humidityBarDefinition,
  tankLevelDefinition,
  loadBarDefinition,
] as const;
