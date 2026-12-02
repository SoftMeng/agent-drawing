import type { ChartDefinition } from '../definition.js';
import { sleepStagesDefinition } from '../sleep-stages.js';
import { vitalsPanelDefinition } from '../vitals-panel.js';
import { glucoseCurveDefinition } from '../glucose-curve.js';
import { heartRateZonesDefinition } from '../heart-rate-zones.js';
import { medicationScheduleDefinition } from '../medication-schedule.js';
import { symptomsHeatmapDefinition } from '../symptoms-heatmap.js';
import { growthCurveDefinition } from '../growth-curve.js';
import { dosageTimelineDefinition } from '../dosage-timeline.js';
import { recoveryPathDefinition } from '../recovery-path.js';
import { labRangesDefinition } from '../lab-ranges.js';

/** health：10 种。 */
export const HealthDefinitions = [
  sleepStagesDefinition,
  vitalsPanelDefinition,
  glucoseCurveDefinition,
  heartRateZonesDefinition,
  medicationScheduleDefinition,
  symptomsHeatmapDefinition,
  growthCurveDefinition,
  dosageTimelineDefinition,
  recoveryPathDefinition,
  labRangesDefinition,
] as const;
