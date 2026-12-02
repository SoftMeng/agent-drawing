import type { ChartDefinition } from '../definition.js';
import { isometricBarDefinition } from '../isometric-bar.js';
import { bar3dDefinition } from '../bar-3d.js';
import { isoCubeDefinition } from '../iso-cube.js';
import { staircaseChartDefinition } from '../staircase-chart.js';
import { stepPyramidDefinition } from '../step-pyramid.js';
import { layerStackDefinition } from '../layer-stack.js';
import { isoMapDefinition } from '../iso-map.js';
import { cubeGridDefinition } from '../cube-grid.js';
import { terraceChartDefinition } from '../terrace-chart.js';
import { prismChartDefinition } from '../prism-chart.js';

/** isometric：10 种。 */
export const IsometricDefinitions = [
  isometricBarDefinition,
  bar3dDefinition,
  isoCubeDefinition,
  staircaseChartDefinition,
  stepPyramidDefinition,
  layerStackDefinition,
  isoMapDefinition,
  cubeGridDefinition,
  terraceChartDefinition,
  prismChartDefinition,
] as const;
