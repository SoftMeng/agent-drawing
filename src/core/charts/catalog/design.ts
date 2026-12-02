import type { ChartDefinition } from '../definition.js';
import { colorPaletteDefinition } from '../color-palette.js';
import { typeScaleDefinition } from '../type-scale.js';
import { spacingScaleDefinition } from '../spacing-scale.js';
import { radiusScaleDefinition } from '../radius-scale.js';
import { iconGridDefinition } from '../icon-grid.js';
import { componentStatesDefinition } from '../component-states.js';
import { mockupFrameDefinition } from '../mockup-frame.js';
import { thumbnailGridDefinition } from '../thumbnail-grid.js';
import { lensChartDefinition } from '../lens-chart.js';
import { magnifierChartDefinition } from '../magnifier-chart.js';

/** design：10 种。 */
export const DesignDefinitions = [
  colorPaletteDefinition,
  typeScaleDefinition,
  spacingScaleDefinition,
  radiusScaleDefinition,
  iconGridDefinition,
  componentStatesDefinition,
  mockupFrameDefinition,
  thumbnailGridDefinition,
  lensChartDefinition,
  magnifierChartDefinition,
] as const;
