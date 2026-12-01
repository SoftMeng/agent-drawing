export type NodeShape = 'rect' | 'diamond' | 'pill' | 'circle' | 'hex';

/** 确定性伪随机：同一 seed 恒得同一抖动，替代 Math.random 保证可复现。 */
export function jitter(seed: number, index: number): number {
  const v = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
  return ((v % 1) + 1) % 1;
}

/** 手绘矩形：四条边用二次贝塞尔轻微起伏。 */
export function roughRectPath(width: number, height: number, seed: number): string {
  const r = 4;
  const s = seed % 10;
  const t1 = (s * 0.5) % 3;
  const t2 = ((s + 1) * 0.5) % 3;
  const r1 = ((s + 2) * 0.5) % 3;
  const r2 = ((s + 3) * 0.5) % 3;
  const b1 = ((s + 4) * 0.5) % 3;
  const b2 = ((s + 5) * 0.5) % 3;
  const l1 = ((s + 6) * 0.5) % 3;
  const l2 = ((s + 7) * 0.5) % 3;

  return [
    `M ${r + t1} ${2 + l2}`,
    `Q ${width / 2} ${-1 + t2} ${width - r - t1} ${2 + r1}`,
    `Q ${width + 1 - r1} ${height / 2} ${width - 2 - r2} ${height - r - b2}`,
    `Q ${width / 2} ${height + 2 - b1} ${r + b2} ${height - 2 - l1}`,
    `Q ${-1 + l2} ${height / 2} ${r + t1} ${2 + l2}`,
    'Z',
  ].join(' ');
}

/** 手绘菱形：决策节点。 */
export function roughDiamondPath(width: number, height: number, seed: number): string {
  const midX = width / 2;
  const midY = height / 2;
  const j1 = (jitter(seed, 1) - 0.5) * 4;
  const j2 = (jitter(seed, 2) - 0.5) * 4;
  const j3 = (jitter(seed, 3) - 0.5) * 4;
  const j4 = (jitter(seed, 4) - 0.5) * 4;

  return [
    `M ${midX + j1} ${j2}`,
    `Q ${width - 5} ${midY * 0.5} ${width + j3} ${midY}`,
    `Q ${width - 5} ${midY * 1.5} ${midX + j4} ${height + j1}`,
    `Q ${5} ${midY * 1.5} ${j2} ${midY}`,
    `Q ${5} ${midY * 0.5} ${midX + j1} ${j2}`,
    'Z',
  ].join(' ');
}

/** 手绘胶囊：起止节点。 */
export function roughPillPath(width: number, height: number, seed: number): string {
  const r = height / 2;
  const j1 = (jitter(seed, 1) - 0.5) * 3;
  const j2 = (jitter(seed, 2) - 0.5) * 3;

  return [
    `M ${r} ${j1}`,
    `L ${width - r} ${j2}`,
    `C ${width} 0 ${width} ${height} ${width - r} ${height + j1}`,
    `L ${r} ${height + j2}`,
    `C 0 ${height} 0 0 ${r} ${j1}`,
    'Z',
  ].join(' ');
}

export function cleanRectPath(width: number, height: number, radius = 12): string {
  const r = Math.min(radius, width / 2, height / 2);
  return [
    `M ${r} 0`,
    `H ${width - r}`,
    `Q ${width} 0 ${width} ${r}`,
    `V ${height - r}`,
    `Q ${width} ${height} ${width - r} ${height}`,
    `H ${r}`,
    `Q 0 ${height} 0 ${height - r}`,
    `V ${r}`,
    `Q 0 0 ${r} 0`,
    'Z',
  ].join(' ');
}

export function cleanDiamondPath(width: number, height: number): string {
  return `M ${width / 2} 0 L ${width} ${height / 2} L ${width / 2} ${height} L 0 ${height / 2} Z`;
}

export function cleanPillPath(width: number, height: number): string {
  const r = height / 2;
  return [
    `M ${r} 0`,
    `L ${width - r} 0`,
    `A ${r} ${r} 0 0 1 ${width - r} ${height}`,
    `L ${r} ${height}`,
    `A ${r} ${r} 0 0 1 ${r} 0`,
    'Z',
  ].join(' ');
}

/** 正六边形，尖角朝上：上下各一个顶点，左右各一条竖边。 */
export function cleanHexPath(width: number, height: number): string {
  return [
    `M ${width / 2} 0`,
    `L ${width} ${height * 0.25}`,
    `L ${width} ${height * 0.75}`,
    `L ${width / 2} ${height}`,
    `L 0 ${height * 0.75}`,
    `L 0 ${height * 0.25}`,
    'Z',
  ].join(' ');
}

/** 手绘六边形：顶点带确定性微抖。 */
export function roughHexPath(width: number, height: number, seed: number): string {
  const j = (index: number) => (jitter(seed, index) - 0.5) * 3;
  return [
    `M ${width / 2 + j(1)} ${j(2)}`,
    `L ${width + j(3)} ${height * 0.25 + j(4)}`,
    `L ${width + j(5)} ${height * 0.75 + j(6)}`,
    `L ${width / 2 + j(7)} ${height + j(8)}`,
    `L ${j(9)} ${height * 0.75 + j(10)}`,
    `L ${j(11)} ${height * 0.25 + j(12)}`,
    'Z',
  ].join(' ');
}

/** 尖顶六边形的六个顶点（尖顶朝上）：宽 √3r、高 2r。 */
export function hexPoints(
  cx: number,
  cy: number,
  radius: number,
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    points.push({ x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) });
  }
  return points;
}

/** 统一入口：按形状与风格选路径。 */
export function shapePath(
  shape: NodeShape,
  width: number,
  height: number,
  seed: number,
  handDrawn: boolean,
  radius = 12,
): string {
  if (handDrawn) {
    if (shape === 'diamond') return roughDiamondPath(width, height, seed);
    if (shape === 'hex') return roughHexPath(width, height, seed);
    if (shape === 'pill' || shape === 'circle') return roughPillPath(width, height, seed);
    return roughRectPath(width, height, seed);
  }
  if (shape === 'diamond') return cleanDiamondPath(width, height);
  if (shape === 'hex') return cleanHexPath(width, height);
  if (shape === 'pill' || shape === 'circle') return cleanPillPath(width, height);
  return cleanRectPath(width, height, radius);
}
