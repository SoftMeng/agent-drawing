import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import opentype, { type Font, type Glyph } from 'opentype.js';
import { RANGES } from './generate-font-metrics.js';

/**
 * 生成字体内嵌用的子集字体。
 *
 * SVG 内嵌字体后不依赖阅读者机器上的字体 —— 但整份 TTF 太大（Inter 317KB）。
 * 子集只保留**度量表覆盖的码位**（与版面计算依据同源），字体文件小一个量级。
 *
 * 运行期只读文件、不解析字体 —— 与度量表同一套路。
 */

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(projectRoot, 'assets/fonts/src');
const subsetDir = join(projectRoot, 'assets/fonts/subset');
const manifestPath = join(projectRoot, 'src/core/theme/font-subset.ts');

/** 主题字体 id → 家族名与源文件。家族名必须与 SVG 里 font-family 栈首项一致。 */
const FAMILIES: { id: string; family: string; regular: string; bold?: string }[] = [
  { id: 'clean', family: 'Inter', regular: 'inter-400.ttf', bold: 'inter-700.ttf' },
  { id: 'sketch', family: 'Caveat', regular: 'caveat-400.ttf', bold: 'caveat-700.ttf' },
  { id: 'marker', family: 'Permanent Marker', regular: 'permanent-marker-400.ttf' },
  { id: 'serif', family: 'Source Serif 4', regular: 'source-serif-4-400.ttf', bold: 'source-serif-4-700.ttf' },
];

function codepoints(): number[] {
  const codes: number[] = [];
  for (const [from, to] of RANGES) {
    for (let code = from; code <= to; code += 1) codes.push(code);
  }
  return codes;
}

/** 取出码位对应的字形；字体里没有的码位跳过。 */
function subsetGlyphs(font: Font, codes: number[]): Glyph[] {
  const glyphs: Glyph[] = [];
  const seen = new Set<number>();
  const notdef = font.glyphs.get(0);
  if (!notdef) throw new Error('字体缺少 .notdef 字形');
  glyphs.push(
    new opentype.Glyph({ name: '.notdef', unicode: 0, advanceWidth: notdef.advanceWidth, path: notdef.path }),
  );

  for (const code of codes) {
    if (seen.has(code)) continue;
    seen.add(code);
    const glyph = font.charToGlyph(String.fromCodePoint(code));
    if (!glyph || glyph.index === 0) continue;
    glyphs.push(
      new opentype.Glyph({
        name: glyph.name ?? `g${code}`,
        unicode: code,
        advanceWidth: glyph.advanceWidth,
        path: glyph.path,
      }),
    );
  }
  return glyphs;
}

/** 生成子集；比源文件还大时用源文件（写表器可能把某些字体写胖）。 */
function buildSubset(source: Buffer): { buffer: Buffer; glyphs: number } {
  const font = opentype.parse(
    source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength) as ArrayBuffer,
  );
  const glyphs = subsetGlyphs(font, codepoints());
  const subset = new opentype.Font({
    familyName: font.names.fontFamily?.en ?? 'Subset',
    styleName: 'Regular',
    unitsPerEm: font.unitsPerEm,
    ascender: font.ascender,
    descender: font.descender,
    glyphs,
  });
  const buffer = Buffer.from(subset.toArrayBuffer());
  return buffer.length < source.length ? { buffer, glyphs: glyphs.length } : { buffer: source, glyphs: glyphs.length };
}

function main(): void {
  if (!existsSync(subsetDir)) mkdirSync(subsetDir, { recursive: true });

  const rows: string[] = [];
  for (const entry of FAMILIES) {
    const files: { weight: string; name: string }[] = [];
    for (const [weight, fileName] of [
      ['400', entry.regular],
      ['700', entry.bold],
    ] as [string, string | undefined][]) {
      if (!fileName) continue;
      const source = readFileSync(join(sourceDir, fileName));
      const { buffer, glyphs } = buildSubset(source);
      const target = join(subsetDir, fileName);
      if (buffer === source) {
        copyFileSync(join(sourceDir, fileName), target);
      } else {
        writeFileSync(target, buffer);
      }
      files.push({ weight, name: fileName });
      const ratio = ((buffer.length / source.length) * 100).toFixed(0);
      console.log(`${fileName}: ${(source.length / 1024).toFixed(0)}KB → ${(buffer.length / 1024).toFixed(0)}KB（${ratio}%，${glyphs} 字形）`);
    }
    rows.push(
      `  ${entry.id}: { family: '${entry.family}', ${files
        .map((file) => `${file.weight === '400' ? 'regular' : 'bold'}: '${file.name}'`)
        .join(', ')} },`,
    );
  }

  const content = `/**
 * 字体内嵌清单：主题字体 id → 家族名与子集文件。
 * 由 \`scripts/generate-font-subset.ts\` 生成，随代码提交。
 */

export interface FontSubsetEntry {
  /** 与 SVG 里 font-family 栈首项一致的名字 */
  family: string;
  /** 常规字重子集 */
  regular: string;
  /** 粗体子集；缺省表示该字体没有粗体 */
  bold?: string;
}

export const FONT_SUBSETS: Record<string, FontSubsetEntry> = {
${rows.join('\n')}
};
`;
  writeFileSync(manifestPath, content);
  console.log(`清单已写入 ${manifestPath}`);
}

main();
