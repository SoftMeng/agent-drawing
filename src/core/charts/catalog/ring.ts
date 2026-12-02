import { chordDefinition } from '../chord.js';
import { stripPlotDefinition } from '../strip-plot.js';
import { populationPyramidDefinition } from '../population-pyramid.js';
import { ganttDefinition } from '../gantt.js';
import { roadmapDefinition } from '../roadmap.js';
import { networkMatrixDefinition } from '../network-matrix.js';
import { stackAreaDefinition } from '../stack-area.js';
import { timelineVerticalDefinition } from '../timeline-vertical.js';
import { multiLineDefinition } from '../multi-line.js';
import { multiRadarDefinition } from '../multi-radar.js';
import { progressListDefinition } from '../progress-list.js';
import { sparklineDefinition } from '../sparkline.js';
import { quadrantDefinition } from '../quadrant.js';
import { bubbleScatterDefinition } from '../bubble-scatter.js';
import { stackedBarDefinition } from '../stacked-bar.js';
import { stackedBarHorizontalDefinition } from '../stacked-bar-horizontal.js';
import { calendarHeatmapDefinition } from '../calendar-heatmap.js';
import { dualAxisDefinition } from '../dual-axis.js';
import { benchmarkDefinition } from '../benchmark.js';
import { fishboneDefinition } from '../fishbone.js';

/** 环形与放射：20 种。 */
export const RingDefinitions = [
  chordDefinition,
  stripPlotDefinition,
  populationPyramidDefinition,
  ganttDefinition,
  roadmapDefinition,
  networkMatrixDefinition,
  stackAreaDefinition,
  timelineVerticalDefinition,
  multiLineDefinition,
  multiRadarDefinition,
  progressListDefinition,
  sparklineDefinition,
  quadrantDefinition,
  bubbleScatterDefinition,
  stackedBarDefinition,
  stackedBarHorizontalDefinition,
  calendarHeatmapDefinition,
  dualAxisDefinition,
  benchmarkDefinition,
  fishboneDefinition,
] as const;
