import { readFile, writeFile } from 'node:fs/promises';
import { rasterize } from '../../src/core/export/output.js';

export interface MontageItem {
  label: string;
  path: string;
}

const COLUMNS = 2;
const CELL_WIDTH = 620;
const CELL_HEIGHT = 349;
const PADDING = 14;
const LABEL_HEIGHT = 26;

/** 把多张 PNG 拼成一张速览图，让评审者一眼看完整体质量。 */
export async function buildMontage(items: MontageItem[], outPath: string): Promise<string | undefined> {
  const usable = [];
  for (const item of items) {
    const buffer = await readFile(item.path).catch(() => undefined);
    if (buffer) usable.push({ label: item.label, base64: buffer.toString('base64') });
  }
  if (usable.length === 0) return undefined;

  const rows = Math.ceil(usable.length / COLUMNS);
  const width = COLUMNS * (CELL_WIDTH + PADDING) + PADDING;
  const height = rows * (CELL_HEIGHT + LABEL_HEIGHT + PADDING) + PADDING;

  const body = usable
    .map((item, index) => {
      const column = index % COLUMNS;
      const row = Math.floor(index / COLUMNS);
      const x = PADDING + column * (CELL_WIDTH + PADDING);
      const y = PADDING + row * (CELL_HEIGHT + LABEL_HEIGHT + PADDING);
      return [
        `<rect x="${x}" y="${y}" width="${CELL_WIDTH}" height="${CELL_HEIGHT}" fill="#f4f4f5" stroke="#e4e4e7"/>`,
        `<image x="${x}" y="${y}" width="${CELL_WIDTH}" height="${CELL_HEIGHT}" preserveAspectRatio="xMidYMid meet" href="data:image/png;base64,${item.base64}"/>`,
        `<text x="${x + CELL_WIDTH / 2}" y="${y + CELL_HEIGHT + 18}" font-size="15" font-weight="600" text-anchor="middle" fill="#18181b">${escapeXml(item.label)}</text>`,
      ].join('');
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#ffffff"/>${body}</svg>`;
  const png = await rasterize(svg, { width });
  await writeFile(outPath, png);
  return outPath;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
