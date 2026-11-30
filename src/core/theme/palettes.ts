/** 每组 6 色，供节点循环取色。顺序即优先级。 */
export const PALETTES: string[][] = [
  // Classic Sketch
  ['#FEF08A', '#BAE6FD', '#FBCFE8', '#BBF7D0', '#FED7AA', '#DDD6FE'],
  // Nordic Blue
  ['#BFDBFE', '#E9D5FF', '#99F6E4', '#C7D2FE', '#E2E8F0', '#A5F3FC'],
  // Warm Earth
  ['#FED7AA', '#FDE68A', '#D9F99D', '#E7E5E4', '#FECACA', '#A7F3D0'],
  // Modern Berry
  ['#DDD6FE', '#F472B6', '#67E8F9', '#A5B4FC', '#FB7185', '#6EE7B7'],
  // Slate Mono
  ['#E2E8F0', '#CBD5E1', '#94A3B8', '#64748B', '#475569', '#334155'],
];

export const DEFAULT_PALETTE_ID = 0;

export function resolvePalette(id: number): string[] {
  const palette = PALETTES[id];
  if (!palette) {
    throw new Error(`Unknown palette: ${id}. Available: 0-${PALETTES.length - 1}`);
  }
  return palette;
}
