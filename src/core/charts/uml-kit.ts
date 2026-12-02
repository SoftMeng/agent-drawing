import type { FontPair } from '../types.js';
import type { Rect } from '../util/geometry.js';
import { renderPanel } from '../primitives/band.js';
import { renderSurface } from '../primitives/surface.js';
import { renderDot } from '../primitives/mark.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderAvatar } from './card-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * UML 族共用件：构造型解析、节点尺寸、类盒分区、关系线。
 * 构造型写在 label 里（«actor» 用户），成员行写在 description 里（换行分隔）。
 */

export interface UmlNode {
  id: string;
  label: string;
  description?: string;
}

const STEREOTYPES: Record<string, string> = {
  actor: 'actor',
  component: 'component',
  package: 'package',
  usecase: 'usecase',
  store: 'store',
  external: 'external',
  person: 'person',
  system: 'system',
  object: 'object',
};

export interface ParsedUmlNode {
  id: string;
  /** 显示标题：已剥掉构造型 */
  title: string;
  stereotype?: string;
  /** start / end / decision / usecase / actor / package / 缺省按类盒渲染 */
  kind: string;
  lines: string[];
}

/** 解析一个 UML 节点：«构造型» 前缀、id 约定的起止点、? 结尾的判定。 */
export function parseUmlNode(node: UmlNode, defaultKind = 'class'): ParsedUmlNode {
  const match = node.label.match(/^«(\w+)»\s*(.+)$/);
  const stereotype = match?.[1];
  const title = match?.[2] ?? node.label;
  let kind = stereotype ? (STEREOTYPES[stereotype] ?? defaultKind) : defaultKind;
  if (node.id === 'start' || node.id === 'end') kind = node.id;
  else if (title.endsWith('?')) kind = 'decision';
  const lines = (node.description ?? '').split('\n').filter((line) => line.trim());
  return { id: node.id, title, stereotype, kind, lines };
}

const COMPARTMENT_TITLE = 34;
/** 带构造型小字的标题区更高：小字 + 主标题两行。 */
const COMPARTMENT_STYLED_TITLE = 44;
const LINE_HEIGHT = 20;

/** 节点文字宽度度量，供尺寸估算。 */
export type Measure = (text: string, fontSize: number) => number;

/** 引擎节点尺寸：按构造型与内容行数估算。 */
export function umlNodeSpec(parsed: ParsedUmlNode, measure: Measure): { width: number; height: number } {
  const textWidth = Math.max(
    measure(parsed.title, FONT.nodeLabel),
    ...parsed.lines.map((line) => measure(line, FONT.archItem)),
    60,
  );
  switch (parsed.kind) {
    case 'actor':
      return { width: 88, height: 64 };
    case 'start':
    case 'end':
      return { width: 30, height: 30 };
    case 'decision':
      return { width: Math.max(110, textWidth + SPACE.lg * 3), height: 60 };
    case 'usecase':
      return { width: Math.max(120, Math.min(230, textWidth + SPACE.xl * 3)), height: 44 };
    case 'activity':
      return { width: Math.max(110, Math.min(220, textWidth + SPACE.xl * 2)), height: 44 };
    default:
      // class / component / package / person / system / store / external：标题区 + 可选成员分区
      return {
        width: Math.max(150, Math.min(260, textWidth + SPACE.xl * 2)),
        height: (parsed.stereotype ? COMPARTMENT_STYLED_TITLE : COMPARTMENT_TITLE) + parsed.lines.length * LINE_HEIGHT + SPACE.sm,
      };
  }
}

export interface UmlNodeStyle {
  font: FontPair;
  handDrawn: boolean;
  seed: number;
  color: string;
}

/** 渲染一个 UML 节点（中性信息图语言）。 */
export function renderUmlNode(parsed: ParsedUmlNode, box: Rect, style: UmlNodeStyle): string {
  switch (parsed.kind) {
    case 'start':
      return renderDot({ cx: box.x + box.width / 2, cy: box.y + box.height / 2, r: 9, fill: DIAGRAM.zoneInk });
    case 'end':
      return (
        renderDot({ cx: box.x + box.width / 2, cy: box.y + box.height / 2, r: 10, fill: 'none', stroke: DIAGRAM.zoneInk, strokeWidth: 2 }) +
        renderDot({ cx: box.x + box.width / 2, cy: box.y + box.height / 2, r: 5, fill: DIAGRAM.zoneInk })
      );
    case 'actor':
      return renderActor(parsed, box, style);
    case 'usecase':
    case 'activity':
      return renderCaptionNode(parsed, box, style, box.height / 2);
    case 'decision':
      return renderDiamond(parsed, box, style);
    default:
      return renderCompartmentBox(parsed, box, style);
  }
}

/** 角色头像 + 下方标题。 */
function renderActor(parsed: ParsedUmlNode, box: Rect, style: UmlNodeStyle): string {
  const cx = box.x + box.width / 2;
  return (
    renderAvatar(cx, box.y + 22, 20, parsed.title, style.color, style.font) +
    renderTextBlock({
      lines: [truncateText(parsed.title, box.width, FONT.archItem)],
      x: cx,
      y: box.y + 58,
      fontSize: FONT.archItem,
      fontFamily: style.font.latin,
      fontFamilyCjk: style.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'middle',
      weight: 600,
    })
  );
}

/** 单体形状：圆角胶囊（用例）等，标题居中。 */
function renderCaptionNode(parsed: ParsedUmlNode, box: Rect, style: UmlNodeStyle, radius: number): string {
  return (
    renderPanel({
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      radius,
      fill: DIAGRAM.cardFill,
      stroke: DIAGRAM.cardStroke,
      strokeWidth: 1.2,
      handDrawn: style.handDrawn,
      seed: style.seed + parsed.id.length,
    }) +
    captionText(parsed, box, style)
  );
}

/** 判定菱形。 */
function renderDiamond(parsed: ParsedUmlNode, box: Rect, style: UmlNodeStyle): string {
  const path = shapePath('diamond', box.width, box.height, style.seed, style.handDrawn);
  return (
    renderSurface({ path, x: box.x, y: box.y, fill: DIAGRAM.cardFill, stroke: DIAGRAM.cardStroke, strokeWidth: 1.2 }) +
    captionText(parsed, box, style)
  );
}

function captionText(parsed: ParsedUmlNode, box: Rect, style: UmlNodeStyle): string {
  return renderTextBlock({
    lines: [truncateText(parsed.title, box.width - SPACE.md * 2, FONT.archItem)],
    x: box.x + box.width / 2,
    y: box.y + box.height / 2 + FONT.archItem * 0.35,
    fontSize: FONT.archItem,
    fontFamily: style.font.latin,
    fontFamilyCjk: style.font.cjk,
    fill: DIAGRAM.cardInk,
    anchor: 'middle',
    weight: 600,
  });
}

/** 类盒 / 构造型盒：标题区 + 可选成员分区，发丝线分隔。构造型作小字标题前缀行。 */
function renderCompartmentBox(parsed: ParsedUmlNode, box: Rect, style: UmlNodeStyle): string {
  const isPackage = parsed.kind === 'package';
  const family = familyOf(style.color);
  const parts = [
    isPackage
      ? renderPanel({
          x: box.x,
          y: box.y,
          width: Math.min(box.width * 0.4, 64),
          height: 18,
          radius: { tl: 8, tr: 4, bl: 0, br: 0 },
          fill: family.fill,
          stroke: family.stroke,
          strokeWidth: 1,
          handDrawn: style.handDrawn,
          seed: style.seed,
        })
      : '',
    renderPanel({
      x: box.x,
      y: box.y + (isPackage ? 8 : 0),
      width: box.width,
      height: box.height - (isPackage ? 8 : 0),
      radius: 8,
      fill: DIAGRAM.cardFill,
      stroke: isPackage ? family.stroke : DIAGRAM.cardStroke,
      strokeWidth: 1.2,
      handDrawn: style.handDrawn,
      seed: style.seed + parsed.id.length,
    }),
  ];
  const innerY = box.y + (isPackage ? 8 : 0);
  const caption = parsed.stereotype ? `«${parsed.stereotype}»` : '';
  const headerH = caption ? COMPARTMENT_STYLED_TITLE : COMPARTMENT_TITLE;
  parts.push(
    renderTextBlock({
      lines: [truncateText(parsed.title, box.width - SPACE.md * 2, FONT.nodeLabel)],
      x: box.x + box.width / 2,
      y: innerY + (caption ? 32 : 23),
      fontSize: FONT.nodeLabel,
      fontFamily: style.font.latin,
      fontFamilyCjk: style.font.cjk,
      fill: DIAGRAM.zoneInk,
      anchor: 'middle',
      weight: 700,
    }),
  );
  if (caption) {
    parts.push(
      renderTextBlock({
        lines: [caption],
        x: box.x + box.width / 2,
        y: innerY + 11,
        fontSize: FONT.axisLabel,
        fontFamily: style.font.latin,
        fontFamilyCjk: style.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'middle',
      }),
    );
  }
  if (parsed.lines.length === 0) return parts.join('');

  const dividerY = innerY + headerH;
  parts.push(
    renderPolyline(
      [
        { x: box.x + 1, y: dividerY },
        { x: box.x + box.width - 1, y: dividerY },
      ],
      { color: DIAGRAM.cardStroke, strokeWidth: 1, handDrawn: false, seed: style.seed },
    ),
  );
  parsed.lines.forEach((line, index) => {
    parts.push(
      renderTextBlock({
        lines: [truncateText(line, box.width - SPACE.md * 2, FONT.archItem)],
        x: box.x + SPACE.md,
        y: dividerY + 18 + index * LINE_HEIGHT,
        fontSize: FONT.archItem,
        fontFamily: style.font.latin,
        fontFamilyCjk: style.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
  });
  return parts.join('');
}

export interface UmlEdge {
  points: { x: number; y: number }[];
  label?: string;
  dashed?: boolean;
  /** 两端盒子：标签锚点按盒子间隙求，保证不压盒内文字 */
  from?: Rect;
  to?: Rect;
}

export interface UmlEdgeStyle {
  font: FontPair;
  handDrawn: boolean;
  seed: number;
  /** 标签宽度度量：钳位需要半宽 */
  measure?: Measure;
}

/** 关系线：实线为关联，虚线为依赖；标签锚在两端盒子的间隙中央。 */
export function renderUmlEdge(edge: UmlEdge, style: UmlEdgeStyle): string {
  if (edge.points.length < 2) return '';
  const parts = [
    renderPolyline(edge.points, {
      color: DIAGRAM.connector,
      strokeWidth: 1.4,
      handDrawn: style.handDrawn,
      seed: style.seed,
      dash: edge.dashed ? '5 5' : undefined,
      opacity: 0.85,
    }),
  ];
  if (edge.label && edge.from && edge.to) {
    const half = (style.measure?.(edge.label, FONT.axisLabel) ?? 0) / 2 + 2;
    const fx = edge.from.x + edge.from.width / 2;
    const fy = edge.from.y + edge.from.height / 2;
    const tx = edge.to.x + edge.to.width / 2;
    const ty = edge.to.y + edge.to.height / 2;
    // 水平间隙优先（LR），否则垂直间隙（TB）
    const horizontal = edge.from.x + edge.from.width <= edge.to.x || edge.to.x + edge.to.width <= edge.from.x;
    let x = (fx + tx) / 2;
    let y = (fy + ty) / 2 - 10;
    if (horizontal) {
      const left = edge.from.x + edge.from.width <= edge.to.x ? edge.from : edge.to;
      const right = edge.from.x + edge.from.width <= edge.to.x ? edge.to : edge.from;
      x = Math.min(Math.max(x, left.x + left.width + half), right.x - half);
    } else {
      const top = edge.from.y + edge.from.height <= edge.to.y ? edge.from : edge.to;
      const bottom = edge.from.y + edge.from.height <= edge.to.y ? edge.to : edge.from;
      y = Math.min(Math.max(y - 8, top.y + top.height + half), bottom.y - half);
    }
    parts.push(
      renderTextBlock({
        lines: [truncateText(edge.label, 120, FONT.axisLabel)],
        x,
        y,
        fontSize: FONT.axisLabel,
        fontFamily: style.font.latin,
        fontFamilyCjk: style.font.cjk,
        fill: DIAGRAM.connectorInk,
        anchor: 'middle',
      }),
    );
  }
  return parts.join('');
}
