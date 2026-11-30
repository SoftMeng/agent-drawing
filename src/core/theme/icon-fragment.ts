import { ICONS } from './icons.js';

/** 按名称取图标片段：全名 → 逐级去掉尾段（scan-text → scan）→ undefined。未知图标降级为无图标。 */
export function iconFragment(name: string | undefined): string | undefined {
  if (!name) return undefined;
  const direct = ICONS[name];
  if (direct) return direct;

  const parts = name.split('-');
  for (let end = parts.length - 1; end >= 1; end -= 1) {
    const base = ICONS[parts.slice(0, end).join('-')];
    if (base) return base;
  }
  return undefined;
}
