/**
 * 生成架构图用的图标子集：lucide 的图标节点 → 内联 SVG 片段。
 *
 * 只在开发期运行一次，产物 `src/core/theme/icons.ts` 随包发布，
 * 运行期不依赖 lucide、不读文件 —— 渲染层保持纯函数。
 *
 * 路径数据统一成绝对命令、三位小数：全图 SVG 只有一种路径写法。
 *
 * 用法：npx tsx scripts/generate-icons.ts
 */
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import svgpath from 'svgpath';

const ICON_NAMES = [
  'user', 'users', 'user-round', 'message-circle', 'message-square', 'terminal', 'terminal-square',
  'square-terminal', 'webhook', 'globe', 'mail', 'mail-open', 'phone', 'bot', 'radio', 'share-2', 'send',
  'database', 'server', 'server-cog', 'cpu', 'hard-drive', 'cloud', 'cloud-cog', 'box', 'boxes', 'package',
  'container', 'layers', 'layout-grid', 'component', 'git-branch', 'network', 'workflow',
  'brain', 'brain-circuit', 'puzzle', 'blocks', 'memory-stick', 'microchip', 'circuit-board', 'binary',
  'search', 'scan', 'scan-text', 'scan-line', 'scan-search', 'file-text', 'files', 'file', 'file-code',
  'file-input', 'file-output', 'file-search', 'folder', 'folder-open', 'code', 'code-2', 'wrench',
  'settings', 'cog', 'sliders-horizontal', 'gauge', 'activity', 'zap', 'zap-off', 'refresh-cw', 'clock',
  'timer', 'calendar', 'play', 'check-circle', 'alert-triangle', 'sparkles', 'rocket', 'plug', 'power',
  'shield', 'shield-check', 'lock', 'key', 'eye', 'eye-off', 'chart-bar', 'chart-line', 'pie-chart',
  'bar-chart-3', 'trending-up', 'trending-down', 'list-tree', 'list-checks', 'milestone', 'flag',
  'target', 'compass', 'map', 'map-pin', 'lightbulb', 'flask-conical', 'test-tube', 'paperclip', 'link',
  'unlink', 'hash', 'type', 'scale', 'split', 'merge', 'shuffle', 'history', 'calculator', 'monitor',
  'smartphone', 'tablet', 'printer', 'clipboard-list', 'inbox', 'git-commit-horizontal', 'git-merge',
  'git-pull-request', 'ticket', 'wallet', 'credit-card', 'banknote', 'radar', 'satellite', 'siren',
  'umbrella', 'tags', 'bookmark', 'archive', 'filter', 'maximize', 'minimize', 'chevron-right',
  'corner-down-right', 'wand', 'qr-code', 'barcode', 'circle-dot', 'dot', 'book', 'book-open',
  'building', 'building-2', 'briefcase', 'home', 'route', 'truck', 'plane', 'car', 'wifi', 'bluetooth',
  'battery', 'usb', 'cable', 'router', 'vault', 'gpu', 'kanban',
  'toggle-left', 'share', 'gavel', 'badge', 'award', 'medal', 'trophy', 'crown', 'star', 'log-in',
  'log-out', 'forward', 'reply', 'pen', 'pen-line', 'pen-tool', 'pencil', 'edit', 'fingerprint',
  'funnel', 'repeat', 'rotate-cw', 'import', 'download', 'upload', 'external-link', 'cloud-upload',
  'cloud-download', 'database-backup', 'braces', 'variable', 'at-sign', 'bug', 'bug-off',
  'life-buoy', 'lightbulb-off', 'ghost', 'palette', 'brush', 'paintbrush', 'image', 'video', 'music',
  'mic', 'volume-2', 'camera', 'aperture', 'focus', 'crosshair', 'locate', 'map-pinned',
  'footprints', 'milestone', 'circle-gauge',
  'smile', 'meh', 'frown', 'laugh', 'angry', 'smile-plus', 'heart', 'heart-crack',
  'thumbs-up', 'thumbs-down', 'coffee', 'pizza', 'utensils', 'shopping-cart',
  'shopping-bag', 'gift', 'graduation-cap', 'baby', 'dog', 'cat', 'flower',
  'flower-2', 'tree-pine', 'droplets', 'flame', 'snowflake', 'sun', 'moon',
  'circle-check', 'circle-x', 'circle-minus', 'percent', 'handshake',
  'bike', 'bus', 'train-front', 'ship', 'sailboat', 'footprints', 'wheelchair',
];

type IconNode = [string, Record<string, string | number>][];

/** 路径数据规范化：绝对命令 + 三位小数。 */
function canonicalPath(d: string): string {
  return svgpath(d).abs().unshort().round(3).toString();
}

function toFragment(node: IconNode): string | undefined {
  const parts: string[] = [];
  for (const [tag, attrs] of node) {
    const entries = Object.entries(attrs).map(([key, value]) =>
      key === 'd' && typeof value === 'string'
        ? [key, canonicalPath(value)] as const
        : ([key, String(value)] as const),
    );
    const text = entries.map(([key, value]) => `${key}="${value}"`).join(' ');
    if (tag === 'path') parts.push(`<path ${text}/>`);
    else if (tag === 'circle') parts.push(`<circle ${text}/>`);
    else if (tag === 'ellipse') parts.push(`<ellipse ${text}/>`);
    else if (tag === 'rect') parts.push(`<rect ${text}/>`);
    else if (tag === 'line') parts.push(`<line ${text}/>`);
    else if (tag === 'polyline') parts.push(`<polyline ${text}/>`);
    else return undefined;
  }
  return parts.join('');
}

function pascal(name: string): string {
  return name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

async function main(): Promise<void> {
  const lucide = (await import('lucide')) as unknown as Record<string, unknown>;
  const entries: string[] = [];
  const missing: string[] = [];

  for (const name of new Set(ICON_NAMES)) {
    const node = lucide[pascal(name)] as IconNode | undefined;
    const fragment = node ? toFragment(node) : undefined;
    if (!fragment) {
      missing.push(name);
      continue;
    }
    entries.push(`  '${name}': '${fragment.replace(/'/g, "\\'")}',`);
  }

  const body = `/**
 * 架构图图标子集（来自 lucide，ISC 许可）。
 * 由 scripts/generate-icons.ts 生成，请勿手工编辑。
 * 坐标基于 24×24 视窗，渲染时按 scale 缩放。
 * 查找逻辑在 core/theme/icon-fragment.ts（全名 → 逐级去尾段）。
 */

export const ICONS: Record<string, string> = {
${entries.join('\n')}
};
`;

  await writeFile(resolve('src/core/theme/icons.ts'), body, 'utf8');
  console.log(`生成 ${entries.length} 个图标${missing.length > 0 ? `，缺失 ${missing.join(',')}` : ''}`);
}

main();
