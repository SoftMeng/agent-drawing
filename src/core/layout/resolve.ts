import type { Density, LayoutSpec, SizeClass, HeightClass } from './types.js';

const DENSITY_FACTOR: Record<Density, number> = { compact: 0.75, balanced: 1, spacious: 1.3 };
const WIDTH_FACTOR: Record<SizeClass, number> = { narrow: 0.75, normal: 1, wide: 1.3 };
const HEIGHT_FACTOR: Record<HeightClass, number> = { short: 0.78, normal: 1, tall: 1.22 };

/** emphasis 描边强化倍率 */
export const EMPHASIS_STROKE = 1.6;

/** 合并布局意图：override 同键优先；未提供的一方原样保留。 */
export function mergeLayout(base?: LayoutSpec, override?: LayoutSpec): LayoutSpec | undefined {
  if (!base) return override;
  if (!override) return base;
  return {
    density: override.density ?? base.density,
    direction: override.direction ?? base.direction,
    emphasis: override.emphasis ?? base.emphasis,
    nodeSizes: override.nodeSizes ?? base.nodeSizes,
  };
}

/** 密度 → 间距/间隙缩放系数。缺省 balanced = 1，保证与历史输出一致。 */
export function densityFactor(hints: LayoutSpec | undefined): number {
  return DENSITY_FACTOR[hints?.density ?? 'balanced'];
}

export function isEmphasized(hints: LayoutSpec | undefined, id: string): boolean {
  return hints?.emphasis?.includes(id) ?? false;
}

/** 条目的宽度档位 → 像素。档位表由各图表自定义，此处只做映射与夹取。 */
export function widthFor(
  hints: LayoutSpec | undefined,
  id: string,
  baseWidth: number,
  limits?: { min?: number; max?: number },
): number {
  const hint = hints?.nodeSizes?.find((item) => item.id === id)?.width ?? 'normal';
  const value = baseWidth * WIDTH_FACTOR[hint];
  return Math.min(limits?.max ?? Infinity, Math.max(limits?.min ?? 0, value));
}

/** 条目的宽度档位 → 相对权重。用于按权重分配可用宽度。 */
export function widthWeight(hints: LayoutSpec | undefined, id: string): number {
  const hint = hints?.nodeSizes?.find((item) => item.id === id)?.width ?? 'normal';
  return WIDTH_FACTOR[hint];
}

export function heightFor(hints: LayoutSpec | undefined, id: string, baseHeight: number): number {
  const hint = hints?.nodeSizes?.find((item) => item.id === id)?.height ?? 'normal';
  return baseHeight * HEIGHT_FACTOR[hint];
}
