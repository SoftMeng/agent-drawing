import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import opentype from 'opentype.js';
import { buildTable, SOURCES } from '../../scripts/generate-font-metrics.js';
import { metricsFor, measureText } from '../../src/core/text/metrics.js';

const root = process.cwd();
const fontDir = join(root, 'assets/fonts/src');

/** 直接从字体文件求文本宽度（逐字前进宽度求和，不做整形）。 */
function realWidth(fontId: string, text: string, fontSize: number): number {
  const buffer = readFileSync(join(fontDir, SOURCES[fontId]!));
  const font = opentype.parse(
    buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
  );
  let em = 0;
  for (const ch of text) {
    const index = font.charToGlyphIndex(ch);
    em += (font.glyphs.get(index)?.advanceWidth ?? 0) / font.unitsPerEm;
  }
  return em * fontSize;
}

const SAMPLE = 'Product Roadmap 2026';

describe('字宽度量表', () => {
  it('生成物与源字体同步', () => {
    const committed = readFileSync(join(root, 'src/core/theme/font-metrics.ts'), 'utf8');
    expect(buildTable()).toBe(committed);
  });

  it('度量等于真实字体宽度', () => {
    for (const fontId of Object.keys(SOURCES)) {
      const metrics = metricsFor(fontId);
      expect(metrics.width(SAMPLE, 100), fontId).toBeCloseTo(realWidth(fontId, SAMPLE, 100), 2);
    }
  });

  it('中文按全角计', () => {
    expect(metricsFor('clean').width('技术栈', 14)).toBeCloseTo(42, 6);
  });

  it('经验表不足以替代真实度量', () => {
    const drift = Object.keys(SOURCES).map((fontId) => {
      const exact = metricsFor(fontId).width(SAMPLE, 100);
      return Math.abs(measureText(SAMPLE, 100) - exact) / exact;
    });
    expect(Math.max(...drift)).toBeGreaterThan(0.02);
  });

  it('未知字体回退到经验表', () => {
    const metrics = metricsFor('nonexistent');
    expect(metrics.width(SAMPLE, 100)).toBeCloseTo(measureText(SAMPLE, 100), 6);
  });
});
