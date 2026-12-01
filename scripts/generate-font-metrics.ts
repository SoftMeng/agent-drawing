import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import opentype, { type Font } from 'opentype.js';

/**
 * 从随包字体生成字宽度量表。
 *
 * 运行期不解析字体、不读文件（渲染层保持纯函数），度量表在开发期生成后随代码提交，
 * 与 `scripts/generate-icons.ts` 生成 `src/core/theme/icons.ts` 同一套路。
 */

/** 主题字体 id → 源字体文件（取常规字重，度量表按常规字重建立）。 */
export const SOURCES: Record<string, string> = {
  clean: 'inter-400.ttf',
  sketch: 'caveat-400.ttf',
  marker: 'permanent-marker-400.ttf',
  serif: 'source-serif-4-400.ttf',
};

/** 收录的码位区间：ASCII、Latin-1、通用标点、箭头。字体内嵌的子集用同一组区间。 */
export const RANGES: [number, number][] = [
  [0x20, 0x7e],
  [0xa0, 0xff],
  [0x2010, 0x203a],
  [0x2190, 0x21ff],
];

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fontDir = join(projectRoot, 'assets/fonts/src');
const outputPath = join(projectRoot, 'src/core/theme/font-metrics.ts');

function codepoints(): number[] {
  const codes: number[] = [];
  for (const [from, to] of RANGES) {
    for (let code = from; code <= to; code += 1) codes.push(code);
  }
  return codes;
}

/** 字体的逐码位前进宽度（em）。缺字形记 0，由运行期回退到经验表。 */
function measure(font: Font, codes: number[]): string {
  const entries: string[] = [];
  for (const code of codes) {
    const glyph = font.charToGlyphIndex(String.fromCodePoint(code));
    if (!glyph) continue;
    const advance = font.glyphs.get(glyph)?.advanceWidth ?? 0;
    if (advance <= 0) continue;
    entries.push(`${code}:${(advance / font.unitsPerEm).toFixed(6)}`);
  }
  return entries.join(' ');
}

/** 生成度量表内容。源字体缺失即报错，不静默产出空表。 */
export function buildTable(): string {
  const files = new Set(readdirSync(fontDir));
  const rows: string[] = [];

  for (const [fontId, fileName] of Object.entries(SOURCES)) {
    if (!files.has(fileName)) {
      throw new Error(`缺少源字体：assets/fonts/src/${fileName}`);
    }
    const buffer = readFileSync(join(fontDir, fileName));
    const font = opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));
    const table = measure(font, codepoints());
    rows.push(`  ${fontId}: '${table}',`);
  }

  return `/**
 * 字宽度量表：逐码位的前进宽度（em）。
 *
 * 生成物 —— 由 \`npx tsx scripts/generate-font-metrics.ts\` 生成，勿手改。
 * 数据来源：assets/fonts/src/ 下的随包字体（见 assets/fonts/SOURCES.md）。
 * 键是码位十进制，值是 em 比例；运行期查表即得真实宽度，未收录的字符回退到经验表。
 */

export const FONT_METRICS: Record<string, string> = {
${rows.join('\n')}
};
`;
}

/** 写出度量表到生成物路径。 */
export function writeTable(content: string): void {
  writeFileSync(outputPath, content, 'utf8');
  process.stdout.write(`已写入 ${outputPath}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeTable(buildTable());
}
