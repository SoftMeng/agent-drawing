/**
 * opentype.js 只在开发期用（生成字宽度量表与字体内嵌子集），运行期不依赖。
 * 这里只声明用到的最小 API，避免为一个开发期工具引入完整类型包。
 */
declare module 'opentype.js' {
  export interface Glyph {
    advanceWidth: number;
    name?: string;
    unicode?: number;
    index?: number;
    path: unknown;
  }

  export interface GlyphSet {
    get(index: number): Glyph | undefined;
  }

  export interface Font {
    unitsPerEm: number;
    glyphs: GlyphSet;
    charToGlyphIndex(ch: string): number;
    charToGlyph(ch: string): Glyph;
    ascender: number;
    descender: number;
    names: { fontFamily?: { en?: string } };
  }

  export interface FontOptions {
    familyName: string;
    styleName: string;
    unitsPerEm: number;
    ascender: number;
    descender: number;
    glyphs: Glyph[];
  }

  const opentype: {
    parse(buffer: ArrayBuffer): Font;
    Glyph: new (options: { name: string; unicode: number; advanceWidth: number; path: unknown }) => Glyph;
    Font: new (options: FontOptions) => Font & { toArrayBuffer(): ArrayBuffer };
  };
  export default opentype;
}
