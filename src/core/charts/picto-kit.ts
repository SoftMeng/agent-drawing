import { el } from '../primitives/attrs.js';
import { iconFragment } from '../theme/icon-fragment.js';
import { inferIcon } from '../theme/icon-rules.js';
import { DIAGRAM } from '../theme/diagram.js';

/**
 * 象形与符号族共用件：符号解析、单符号绘制、象形行。
 * 符号一律取自随包图标子集（lucide），语义名由 inferIcon 兜底。
 */

/** 符号片段：显式 lucide 名优先，退回语义推断，再退回 undefined。 */
export function symbolFor(label: string, explicit?: string): string | undefined {
  return iconFragment(explicit?.trim() || undefined) ?? iconFragment(inferIcon(label));
}

export interface SymbolSpec {
  /** 左上角（图标视窗坐标系缩放前的屏幕坐标） */
  x: number;
  y: number;
  size: number;
  fragment: string;
  color: string;
  opacity?: number;
}

/** 单个符号：24×24 视窗缩放绘制。 */
export function renderSymbol(spec: SymbolSpec): string {
  const scale = spec.size / 24;
  return el(
    'g',
    {
      transform: `translate(${spec.x}, ${spec.y}) scale(${scale})`,
      fill: 'none',
      stroke: spec.color,
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      opacity: spec.opacity,
    },
    spec.fragment,
  );
}

export interface PictoRowSpec {
  x: number;
  y: number;
  /** 单个符号的边长 */
  unit: number;
  gap: number;
  total: number;
  filled: number;
  /** 尾部未满一格的占比 0~1 */
  partial?: number;
  fragment: string;
  color: string;
}

/** 象形行：total 个槽位，前 filled 个全色、下一个按 partial 半透明，其余置灰。 */
export function renderPictoRow(spec: PictoRowSpec): string {
  const parts: string[] = [];
  for (let index = 0; index < spec.total; index += 1) {
    const x = spec.x + index * (spec.unit + spec.gap);
    if (index < spec.filled) {
      parts.push(renderSymbol({ x, y: spec.y, size: spec.unit, fragment: spec.fragment, color: spec.color }));
    } else if (index === spec.filled && spec.partial && spec.partial > 0.08) {
      parts.push(
        renderSymbol({ x, y: spec.y, size: spec.unit, fragment: spec.fragment, color: spec.color, opacity: spec.partial }),
      );
    } else {
      parts.push(renderSymbol({ x, y: spec.y, size: spec.unit, fragment: spec.fragment, color: DIAGRAM.connector, opacity: 0.45 }));
    }
  }
  return parts.join('');
}
