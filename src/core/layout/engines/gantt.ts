import type { EngineEdge, EngineLayout, EngineNode } from './types.js';
import type { Rect } from './types.js';
import type { SpacingRoles } from '../spacing.js';

export interface GanttTaskSpec {
  id: string;
  label: string;
  /** 开始时间（与刻度同单位） */
  start: number;
  /** 持续时长 */
  duration: number;
}

export interface GanttLaneSpec {
  id: string;
  label: string;
  tasks: GanttTaskSpec[];
}

export interface GanttRequest {
  lanes: GanttLaneSpec[];
  area: Rect;
  spacing: SpacingRoles;
  /** 额外输出每条泳道的阶段条（覆盖整条泳道的时间跨度） */
  phaseBars?: boolean;
}

/** 左侧泳道名列宽。 */
const LABEL_W = 110;

/**
 * 甘特图：泳道按时间轴排布任务条。
 * 时间范围由任务起止解出，条长即持续时长。
 */
export function layoutGantt(request: GanttRequest): EngineLayout {
  const { area, lanes } = request;
  const tasks = lanes.flatMap((lane) => lane.tasks);
  if (tasks.length === 0) {
    return { nodes: [], edges: [], groups: [], width: area.width, height: area.height };
  }

  const starts = tasks.map((task) => task.start);
  const ends = tasks.map((task) => task.start + task.duration);
  const min = Math.min(...starts);
  const max = Math.max(...ends);
  const span = max - min || 1;

  const plotX = area.x + LABEL_W;
  const plotWidth = area.width - LABEL_W;
  const laneCount = Math.max(1, lanes.length);
  const laneHeight = area.height / laneCount;
  const barHeight = Math.min(26, laneHeight * 0.42);

  const nodes: EngineNode[] = [];
  const groups: EngineLayout['groups'] = [];

  lanes.forEach((lane, laneIndex) => {
    const laneY = area.y + laneIndex * laneHeight;
    groups.push({
      id: lane.id,
      label: lane.label,
      box: { x: area.x, y: laneY, width: area.width, height: laneHeight },
      labelPoint: { x: area.x + LABEL_W * 0.5, y: laneY + laneHeight / 2 },
      headerHeight: LABEL_W,
      childIds: lane.tasks.map((task) => task.id),
    });

    lane.tasks.forEach((task) => {
      const x = plotX + ((task.start - min) / span) * plotWidth;
      const width = Math.max(6, (task.duration / span) * plotWidth);
      nodes.push({
        id: task.id,
        groupId: lane.id,
        box: {
          x,
          y: laneY + (laneHeight - barHeight) / 2,
          width,
          height: barHeight,
        },
      });
    });

    if (request.phaseBars && lane.tasks.length > 0) {
      const laneStart = Math.min(...lane.tasks.map((task) => task.start));
      const laneEnd = Math.max(...lane.tasks.map((task) => task.start + task.duration));
      nodes.push({
        id: `phase:${lane.id}`,
        groupId: lane.id,
        box: {
          x: plotX + ((laneStart - min) / span) * plotWidth,
          y: laneY + (laneHeight - barHeight) / 2,
          width: Math.max(6, ((laneEnd - laneStart) / span) * plotWidth),
          height: barHeight,
        },
      });
    }
  });

  const edges: EngineEdge[] = [];

  // 时间轴刻度：整数步长，最多五个
  const step = Math.max(1, Math.round(span / 4));
  const count = Math.max(1, Math.min(5, Math.floor(span / step) + 1));
  const ticks = Array.from({ length: count }, (_, index) => ({
    value: min + step * index,
    x: plotX + (plotWidth * step * index) / span,
  }));

  return {
    nodes,
    edges,
    groups,
    axis: { ticks, plot: { x: plotX, y: area.y, width: plotWidth, height: area.height } },
    width: area.width,
    height: area.height,
  };
}
