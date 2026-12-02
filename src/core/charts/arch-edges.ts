import type { FontPair } from '../types.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { measureText, type TextMetrics } from '../text/metrics.js';
import { pointAtPath, type Point, type Rect } from '../util/geometry.js';
import { FONT } from '../design/tokens.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 路径在某处的法线：标签沿线平移，贴在连线旁边而不是压在线上。 */
function normalAt(points: Point[], t: number): Point {
  const a = pointAtPath(points, Math.max(0, t - 0.03));
  const b = pointAtPath(points, Math.min(1, t + 0.03));
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  if (length < 1e-6) return { x: 0, y: -1 };
  return { x: -dy / length, y: dx / length };
}

/** 边标签落点：中点优先，沿路径向两端、向路径两侧扩散。标题不容侵占，卡片重叠只作次要扣分。 */
function labelSpot(
  points: Point[],
  labelWidth: number,
  cards: Rect[],
  titles: Rect[],
  placed: Rect[],
): { x: number; y: number; score: number } {
  const half = labelWidth / 2 + 6;
  const overlaps = (point: Point, boxes: Rect[]) =>
    boxes.filter(
      (box) =>
        point.x > box.x - half &&
        point.x < box.x + box.width + half &&
        point.y > box.y - 12 &&
        point.y < box.y + box.height + 12,
    ).length;

  const stations = [0.5, 0.44, 0.56, 0.38, 0.62, 0.32, 0.68, 0.26, 0.74, 0.2, 0.8, 0.14, 0.86];
  const offsets = [0, 18, -18, 34, -34, 50, -50];

  let best = pointAtPath(points, 0.5);
  let bestScore = Number.POSITIVE_INFINITY;
  for (const offset of offsets) {
    for (const t of stations) {
      const base = pointAtPath(points, t);
      const normal = normalAt(points, t);
      const point = { x: base.x + normal.x * offset, y: base.y + normal.y * offset };
      // 标题与卡片都压不得，已放标签尽量不压
      const score =
        overlaps(point, titles) * 10_000 + overlaps(point, cards) * 10_000 + overlaps(point, placed) * 1_000;
      if (score === 0) return { ...point, score: 0 };
      if (score < bestScore) {
        best = point;
        bestScore = score;
      }
    }
  }
  return { ...best, score: bestScore };
}

export interface EdgeLayerInput {
  edges: { points: Point[]; label?: string }[];
  /** 卡片占位 */
  cards: Rect[];
  /** 各级标题占位：标签不许压 */
  titles: Rect[];
  font: FontPair;
  /** 真实字体度量：边标签宽度按它算 */
  metrics?: TextMetrics;
  handDrawn: boolean;
  seed: number;
}

/**
 * 连线层：折线 + 边标签。
 * 标签沿路径找空位；实在没空位时垫一块白底徽片，压在卡片上也读得清。
 */
export function renderEdgeLayer(input: EdgeLayerInput): {
  connectors: string[];
  chips: string[];
  labels: string[];
} {
  const { edges, font, handDrawn, seed } = input;
  /** 已放下的标签：后面的标签要避开它们 */
  const placed: Rect[] = [];
  const connectors: string[] = [];
  const chips: string[] = [];
  const labels: string[] = [];

  for (const [index, edge] of edges.entries()) {
    if (edge.points.length < 2) continue;
    connectors.push(
      renderPolyline(edge.points, {
        color: DIAGRAM.connector,
        strokeWidth: 1.5,
        handDrawn,
        seed: seed + index,
        marker: 'neutral',
        opacity: 0.9,
        sharp: true,
      }),
    );

    if (!edge.label) continue;
    const labelWidth =
      (input.metrics ? input.metrics.width(edge.label, FONT.edgeLabel) : measureText(edge.label, FONT.edgeLabel)) + 12;
    const spot = labelSpot(edge.points, labelWidth, input.cards, input.titles, placed);
    const box = {
      x: spot.x - labelWidth / 2,
      y: spot.y - FONT.edgeLabel * 0.72,
      width: labelWidth,
      height: FONT.edgeLabel * 1.45,
    };
    placed.push(box);
    // 标签一律垫白底：压在连线上也读得清，形状统一像一枚线标
    chips.push(
      renderPanel({
        ...box,
        radius: 6,
        fill: DIAGRAM.markHalo,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1,
        handDrawn,
        seed: seed + index,
      }),
    );
    labels.push(
      renderTextBlock({
        lines: [edge.label],
        x: spot.x,
        y: spot.y + FONT.edgeLabel * 0.36,
        fontSize: FONT.edgeLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.connectorInk,
        weight: 500,
        halo: DIAGRAM.markHalo,
      }),
    );
  }

  return { connectors, chips, labels };
}
