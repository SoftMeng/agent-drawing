/**
 * WCAG 相对亮度与可读前景色。
 * 深填充配浅色文字，浅填充配主题色文字。
 */

function parseHex(hex: string): [number, number, number] | undefined {
  const match = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return undefined;
  const value = match[1]!;
  if (value.length === 3) {
    return [0, 1, 2].map((index) => Number.parseInt(value[index]! + value[index]!, 16)) as [number, number, number];
  }
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function channel(value: number): number {
  const v = value / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 1;
  return 0.2126 * channel(rgb[0]!) + 0.7152 * channel(rgb[1]!) + 0.0722 * channel(rgb[2]!);
}

/** 亮度低于阈值视为深填充，返回 light；否则返回 dark。解析失败按浅色处理。 */
export function readableText(fill: string, dark: string, light = '#ffffff', threshold = 0.4): string {
  return relativeLuminance(fill) < threshold ? light : dark;
}

/**
 * HSL 归一化：把颜色搬到指定亮度带，保留色相，按比例缩放饱和度。
 * 一个色相由此派生「浅底 / 中间调描边 / 饱和点缀」三件套。
 */
export function normalize(hex: string, lightness: number, saturationScale = 1): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  const [r, g, b] = rgb.map((value) => value / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const span = max - min;
  const sourceL = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (span > 0) {
    s = span / (1 - Math.abs(2 * sourceL - 1));
    h = max === r ? ((g - b) / span) % 6 : max === g ? (b - r) / span + 2 : (r - g) / span + 4;
    h = (h * 60 + 360) % 360;
  }
  const c = (1 - Math.abs(2 * lightness - 1)) * Math.min(1, s * saturationScale);
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lightness - c / 2;
  const sector = Math.floor(h / 60) % 6;
  const parts: [number, number, number] =
    sector === 0
      ? [c, x, 0]
      : sector === 1
        ? [x, c, 0]
        : sector === 2
          ? [0, c, x]
          : sector === 3
            ? [0, x, c]
            : sector === 4
              ? [x, 0, c]
              : [c, 0, x];
  return `#${parts
    .map((value) => Math.round(Math.min(1, Math.max(0, value + m)) * 255).toString(16).padStart(2, '0'))
    .join('')}`;
}

/** 把颜色按比例混白，得到浅色底。 */
export function tint(hex: string, ratio: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  const mixed = rgb.map((value) => Math.round(value + (255 - value) * ratio));
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** 把颜色按比例压暗，得到可读的文字 / 线条色。 */
export function shade(hex: string, ratio: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  const mixed = rgb.map((value) => Math.round(value * (1 - ratio)));
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}
