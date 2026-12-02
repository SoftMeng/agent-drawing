import type { FontPair } from '../types.js';
import type { Rect } from '../util/geometry.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { renderProportionBar } from './plot-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 教育与能力族共用件：掌握度色阶与得分行。
 * 考试记分卡、进度报告、同伴对比共用「标签 + 比例条 + 目标刻度 + 数值」这一行式版式。
 */

/** 掌握度档位：值越大越熟练。 */
export const LEVEL_LABELS = ['了解', '熟悉', '精通'] as const;

/** 掌握度档位的文字。 */
export function levelLabel(level: number): string {
  return LEVEL_LABELS[Math.max(0, Math.min(LEVEL_LABELS.length - 1, Math.round(level) - 1))] ?? String(level);
}

export interface ScoreRowSpec {
  box: Rect;
  label: string;
  /** 数值文案（已格式化） */
  score: string;
  /** 占比 0~1 */
  ratio: number;
  /** 目标刻度位置 0~1，缺省不画 */
  target?: number;
  color: string;
  font: FontPair;
  seed: number;
  handDrawn: boolean;
}

/** 得分行：左侧标签，中间比例条（可带目标刻度），右侧数值。 */
export function renderScoreRow(spec: ScoreRowSpec): string {
  const { box } = spec;
  const labelW = Math.min(150, box.width * 0.24);
  const scoreW = 92;
  const barX = box.x + labelW;
  const barWidth = box.width - labelW - scoreW;
  const centerY = box.y + box.height / 2;

  const parts: string[] = [
    renderTextBlock({
      lines: [spec.label],
      x: box.x,
      y: centerY + FONT.archItem * 0.35,
      fontSize: FONT.archItem,
      fontFamily: spec.font.latin,
      fontFamilyCjk: spec.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 600,
    }),
    renderProportionBar(
      { x: barX, y: centerY - 7, width: barWidth, height: 14 },
      spec.ratio,
      spec.color,
      { track: DIAGRAM.emptyCell, seed: spec.seed, handDrawn: spec.handDrawn },
    ),
    renderTextBlock({
      lines: [spec.score],
      x: box.x + box.width,
      y: centerY + FONT.archItem * 0.35,
      fontSize: FONT.archItem,
      fontFamily: spec.font.latin,
      fontFamilyCjk: spec.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'end',
      weight: 600,
    }),
  ];

  if (spec.target !== undefined) {
    const x = barX + barWidth * Math.max(0, Math.min(1, spec.target));
    parts.push(
      renderSurface({
        path: shapePath('rect', 2.5, 24, spec.seed + 1, spec.handDrawn, 1.2),
        x: x - 1.25,
        y: centerY - 12,
        fill: DIAGRAM.connectorInk,
      }),
    );
  }
  return parts.join('');
}
