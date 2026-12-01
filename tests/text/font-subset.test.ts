import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import opentype from 'opentype.js';
import { RANGES, SOURCES } from '../../scripts/generate-font-metrics.js';
import { FONT_SUBSETS } from '../../src/core/theme/font-subset.js';

const root = process.cwd();
const srcDir = join(root, 'assets/fonts/src');
const subsetDir = join(root, 'assets/fonts/subset');

/** 收录区间内的全部码位。 */
function codepoints(): number[] {
  const codes: number[] = [];
  for (const [from, to] of RANGES) {
    for (let code = from; code <= to; code += 1) codes.push(code);
  }
  return codes;
}

function parse(path: string) {
  const buffer = readFileSync(path);
  return opentype.parse(
    buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
  );
}

describe('内嵌字体子集', () => {
  it('清单里的文件都存在', () => {
    for (const entry of Object.values(FONT_SUBSETS)) {
      for (const file of [entry.regular, entry.bold].filter(Boolean) as string[]) {
        expect(existsSync(join(subsetDir, file)), file).toBe(true);
      }
    }
  });

  it('前进宽度与源字体一致（渲染与度量仍然同源）', () => {
    for (const [fontId, sourceName] of Object.entries(SOURCES)) {
      const entry = FONT_SUBSETS[fontId];
      expect(entry, fontId).toBeDefined();

      const source = parse(join(srcDir, sourceName));
      const subset = parse(join(subsetDir, entry!.regular));
      expect(subset.unitsPerEm).toBe(source.unitsPerEm);

      for (const code of codepoints()) {
        const ch = String.fromCodePoint(code);
        const sourceIndex = source.charToGlyphIndex(ch);
        if (sourceIndex === 0) continue; // 源字体没有这个码位
        const sourceWidth = source.glyphs.get(sourceIndex)?.advanceWidth ?? 0;
        const subsetWidth = subset.glyphs.get(subset.charToGlyphIndex(ch))?.advanceWidth ?? 0;
        expect(subsetWidth, `${fontId} U+${code.toString(16)}`).toBe(sourceWidth);
      }
    }
  });

  it('收录区间内的码位没有丢失', () => {
    const entry = FONT_SUBSETS.clean!;
    const subset = parse(join(subsetDir, entry.regular));
    const source = parse(join(srcDir, SOURCES.clean!));

    const missing = codepoints().filter((code) => {
      const ch = String.fromCodePoint(code);
      if (source.charToGlyphIndex(ch) === 0) return false;
      return subset.charToGlyphIndex(ch) === 0;
    });
    expect(missing).toEqual([]);
  });
});
