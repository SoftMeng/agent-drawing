export type AttrValue = string | number | boolean | undefined | null;

export type Attrs = Record<string, AttrValue>;

export function attrs(map: Attrs): string {
  return Object.entries(map)
    .filter(([, value]) => value !== undefined && value !== null && value !== false)
    .map(([key, value]) => `${key}="${typeof value === 'number' ? round(value) : escapeAttr(String(value))}"`)
    .join(' ');
}

export function el(tag: string, map: Attrs, children?: string): string {
  const open = `<${tag}${map && Object.keys(map).length ? ` ${attrs(map)}` : ''}`;
  if (children === undefined) return `${open}/>`;
  return `${open}>${children}</${tag}>`;
}

export function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

export function round(value: number): number {
  return Math.round(value * 100) / 100;
}
