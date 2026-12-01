import { crc32, deflateSync, inflateSync } from 'node:zlib';

/**
 * PNG 文本块：把任意载荷（结构化图表数据）写进 PNG，图片因此同时是源文件。
 *
 * 块插在第一个 IDAT 之前 —— 多数解析器只读 IDAT 之前与之中的块。
 */

/** PNG 签名之后的第一个 IDAT 块。 */
const IDAT = 'IDAT';

function buildChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, 'latin1');
  const body = Buffer.concat([typeBuf, data]);
  const chunk = Buffer.alloc(data.length + 12);
  chunk.writeUInt32BE(data.length, 0);
  typeBuf.copy(chunk, 4);
  data.copy(chunk, 8);
  chunk.writeUInt32BE(crc32(body) >>> 0, data.length + 8);
  return chunk;
}

/** 把文本写进 PNG 的 zTXt 块（压缩存储），返回新的 PNG。 */
export function embedTextChunk(png: Buffer, key: string, text: string): Buffer {
  const data = Buffer.concat([
    Buffer.from(key, 'latin1'),
    Buffer.from([0, 0]),
    deflateSync(Buffer.from(text, 'utf8')),
  ]);
  const chunk = buildChunk('zTXt', data);

  let offset = 8;
  while (offset + 8 <= png.length) {
    const length = png.readUInt32BE(offset);
    if (png.toString('ascii', offset + 4, offset + 8) === IDAT) {
      return Buffer.concat([png.subarray(0, offset), chunk, png.subarray(offset)]);
    }
    offset += length + 12;
  }
  throw new Error('不是合法的 PNG：找不到 IDAT 块');
}

/** 读回 PNG 里的文本载荷；没有该键返回 undefined。 */
export function readTextChunk(png: Buffer, key: string): string | undefined {
  let offset = 8;
  while (offset + 8 <= png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    const data = png.subarray(offset + 8, offset + 8 + length);

    const isText = type === 'tEXt' || type === 'zTXt';
    const matches =
      isText && data.length > key.length + 1 && data[key.length] === 0 && data.toString('latin1', 0, key.length) === key;
    if (matches) {
      return type === 'tEXt'
        ? data.toString('utf8', key.length + 1)
        : inflateSync(data.subarray(key.length + 2)).toString('utf8');
    }
    offset += length + 12;
  }
  return undefined;
}
