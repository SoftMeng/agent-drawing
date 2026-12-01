import { describe, expect, it } from 'vitest';
import { embedTextChunk, readTextChunk } from '../../src/core/export/png.js';
import { embedPayload, readEmbeddedData } from '../../src/core/export/embedded.js';
import { fontFaceCss } from '../../src/core/export/fonts.js';
import { resolveFont } from '../../src/core/theme/fonts.js';
import type { DiagramData } from '../../src/core/types.js';

/** 1×1 透明 PNG：够用来验证文本块的插入与读回。 */
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

describe('PNG 文本块', () => {
  it('写入后能读回', () => {
    const png = embedTextChunk(TINY_PNG, 'agent-draw', JSON.stringify({ title: '测试' }));
    expect(readTextChunk(png, 'agent-draw')).toBe('{"title":"测试"}');
  });

  it('没有该键时返回 undefined', () => {
    expect(readTextChunk(TINY_PNG, 'agent-draw')).toBeUndefined();
  });

  it('键只是前缀时不误匹配', () => {
    const png = embedTextChunk(TINY_PNG, 'agent-draw', 'x');
    expect(readTextChunk(png, 'agent')).toBeUndefined();
  });

  it('文本块插在 IDAT 之前', () => {
    const png = embedTextChunk(TINY_PNG, 'agent-draw', 'x');
    const idat = png.indexOf(Buffer.from('IDAT'));
    const ztxt = png.indexOf(Buffer.from('zTXt'));
    expect(ztxt).toBeGreaterThan(-1);
    expect(ztxt).toBeLessThan(idat);
  });

  it('写入后仍是合法 PNG（签名完好）', () => {
    const png = embedTextChunk(TINY_PNG, 'agent-draw', 'x');
    expect(png.subarray(0, 8)).toEqual(TINY_PNG.subarray(0, 8));
  });
});

describe('内嵌载荷', () => {
  const data: DiagramData = {
    title: '测试',
    items: [{ id: 'a', label: '构思', description: '梳理核心场景' }],
  };

  it('读回图表类型与数据', () => {
    const png = embedTextChunk(TINY_PNG, 'agent-draw', embedPayload('Process', data));
    const payload = readEmbeddedData(png);
    expect(payload?.type).toBe('Process');
    expect(payload?.data.title).toBe('测试');
    expect(payload?.data.items?.[0]?.label).toBe('构思');
  });

  it('载荷与 render --from 接受的 JSON 同形', () => {
    const parsed = JSON.parse(embedPayload('Process', data)) as Record<string, unknown>;
    expect(Object.keys(parsed)).toEqual(['type', 'data']);
  });

  it('不是 PNG 时返回 undefined', () => {
    expect(readEmbeddedData(Buffer.from('not a png'))).toBeUndefined();
  });

  it('载荷损坏时返回 undefined', () => {
    const png = embedTextChunk(TINY_PNG, 'agent-draw', '{不是 JSON');
    expect(readEmbeddedData(png)).toBeUndefined();
  });

  it('类型无法识别时返回 undefined', () => {
    const png = embedTextChunk(TINY_PNG, 'agent-draw', JSON.stringify({ type: '不存在', data }));
    expect(readEmbeddedData(png)).toBeUndefined();
  });
});

describe('SVG 字体内嵌', () => {
  it('生成 @font-face，载荷是合法 TTF', () => {
    const css = fontFaceCss('clean', resolveFont('clean').latin);
    expect(css).toContain('<style>');
    expect(css).toContain("@font-face{font-family:'Inter'");
    const base64 = /base64,([A-Za-z0-9+/=]+)/.exec(css)?.[1] ?? '';
    expect(base64.length).toBeGreaterThan(1000);
    const font = Buffer.from(base64, 'base64');
    // sfnt 版本号：0x00010000 是 TrueType，'OTTO' 是 CFF
    const tag = font.subarray(0, 4).toString('latin1');
    expect(['\u0000\u0001\u0000\u0000', 'OTTO']).toContain(tag);
  });

  it('常规与粗体各一条', () => {
    const css = fontFaceCss('clean', resolveFont('clean').latin);
    expect(css).toContain('font-weight:400');
    expect(css).toContain('font-weight:700');
  });

  it('字体栈被覆盖时不内嵌', () => {
    expect(fontFaceCss('clean', '"My Font",sans-serif')).toBe('');
  });

  it('未知字体 id 返回空', () => {
    expect(fontFaceCss('nonexistent', '"Inter",sans-serif')).toBe('');
  });
});
