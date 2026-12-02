import type { FontPair } from '../types.js';
import { shapePath, type NodeShape } from '../shape/paths.js';
import { renderTextBlock } from '../text/render.js';
import { fitText, truncateText } from '../text/layout.js';
import { metricsFor } from '../text/metrics.js';
import { radiusFor, SHADOW, TEXT, FONT } from '../design/tokens.js';
import { el } from './attrs.js';
import { renderSurface } from './surface.js';

export interface CardIcon {
  /** 24×24 视窗的 SVG 片段 */
  fragment: string;
  color: string;
  size: number;
}

export interface CardOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  description?: string;
  font: FontPair;
  fontSize: number;
  fill: string;
  stroke: string;
  ink: string;
  /** 副文颜色：缺省沿用主文色 */
  descInk?: string;
  /** 文字块纵向对齐：缺省居中，任务卡用 top */
  align?: 'top' | 'center';
  /** 主文字重：缺省 500 */
  labelWeight?: number;
  icon?: CardIcon;
  /** 左侧色条：标出卡片所属分支 */
  accent?: string;
  /** 图标与文字的间距 */
  iconGap?: number;
  padding?: number;
  radius?: number;
  shape?: NodeShape;
  handDrawn: boolean;
  seed: number;
}

/**
 * 信息卡片：白底浅灰描边，左侧可选图标，文字左对齐。
 * 与节点原语的区别是文字不居中、描边不用主题色 —— 架构图的信息卡语义。
 */
export function renderCard(options: CardOptions): string {
  const {
    x,
    y,
    width,
    height,
    label,
    description,
    font,
    fontSize,
    fill,
    stroke,
    ink,
    icon,
    handDrawn,
    seed,
  } = options;

  const padding = options.padding ?? TEXT.inset;
  const iconGap = options.iconGap ?? 8;
  const path = shapePath(
    options.shape ?? 'rect',
    width,
    height,
    seed,
    handDrawn,
    options.radius ?? radiusFor(width, height, 'card'),
  );

  const parts: string[] = [
    renderSurface({
      path,
      fill,
      stroke,
      strokeWidth: handDrawn ? 1.8 : 1.2,
      shadow: handDrawn ? undefined : SHADOW,
    }),
  ];

  let textX = padding;
  if (options.accent) {
    const barWidth = 3;
    const barHeight = Math.max(8, height - padding * 2);
    parts.push(
      el('path', {
        d: shapePath('rect', barWidth, barHeight, seed, handDrawn),
        fill: options.accent,
        stroke: 'none',
        transform: `translate(${padding}, ${padding})`,
      }),
    );
    textX = padding + barWidth + (iconGap || 8);
  }
  if (icon) {
    const scale = icon.size / 24;
    parts.push(
      el(
        'g',
        {
          // 图标与文字块共一条中轴，而不是各对卡片居中
          transform: `translate(${padding}, ${height / 2 - icon.size / 2}) scale(${scale})`,
          fill: 'none',
          stroke: icon.color,
          'stroke-width': 2,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        },
        icon.fragment,
      ),
    );
    textX = padding + icon.size + iconGap;
  }

  // 文字永远不越出卡片：先折行（两行为限），末行放不下再截断
  const textWidth = Math.max(0, width - textX - padding);
  // 副文不得低于读得清下限
  const descSize = description ? Math.max(fontSize * 0.72, FONT.archItemMin) : 0;
  const maxLines = description ? 1 : Math.max(1, Math.floor((height - padding * 2) / (fontSize * 1.2)));
  const metrics = metricsFor(options.font.id);
  const lines = fitText(label, { maxWidth: textWidth, fontSize, maxLines, behavior: 'wrap', metrics }).lines;
  const titleH = lines.length * fontSize * 1.2;
  const blockH = titleH + (description ? descSize * 1.25 : 0);
  const top = (options.align ?? 'center') === 'top' ? padding : (height - blockH) / 2;

  parts.push(
    renderTextBlock({
      lines,
      x: textX,
      y: top + fontSize * 0.82,
      fontSize,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: ink,
      anchor: 'start',
      weight: options.labelWeight ?? 500,
      lineHeight: 1.2,
    }),
  );

  if (description) {
    parts.push(
      renderTextBlock({
        lines: [truncateText(description, textWidth, descSize)],
        x: textX,
        y: top + titleH + descSize * 0.82,
        fontSize: descSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: options.descInk ?? ink,
        anchor: 'start',
        opacity: options.descInk ? undefined : 0.72,
        lineHeight: 1.25,
      }),
    );
  }

  return el('g', { transform: `translate(${x}, ${y})` }, parts.join(''));
}
