/** 环形排版：相邻卡片不重叠，整体落在可用半径内。 */
export function fitRingWidth(options: {
  count: number;
  gap: number;
  minWidth: number;
  maxWidth: number;
  maxRadius: number;
}): { radius: number; nodeWidth: number } {
  const slotChord = 2 * Math.sin(Math.PI / options.count);
  let nodeWidth = options.maxWidth;
  let radius = (nodeWidth + options.gap) / slotChord;
  if (radius > options.maxRadius) {
    radius = options.maxRadius;
    nodeWidth = Math.max(options.minWidth, radius * slotChord - options.gap);
  }
  return { radius, nodeWidth };
}
