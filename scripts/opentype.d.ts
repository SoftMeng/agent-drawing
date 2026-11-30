/**
 * opentype.js 只在开发期用（生成字宽度量表），运行期不依赖。
 * 这里只声明用到的最小 API，避免为一个开发期工具引入完整类型包。
 */
declare module 'opentype.js' {
  export interface Glyph {
    advanceWidth: number;
  }

  export interface GlyphSet {
    get(index: number): Glyph | undefined;
  }

  export interface Font {
    unitsPerEm: number;
    glyphs: GlyphSet;
    charToGlyphIndex(ch: string): number;
  }

  const opentype: { parse(buffer: ArrayBuffer): Font };
  export default opentype;
}
