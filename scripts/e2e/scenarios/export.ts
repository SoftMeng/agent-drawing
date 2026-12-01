import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Scenario } from '../types.js';
import { check, formatLog, pngSize } from '../runner.js';
import { TYPE_FIXTURES } from '../fixtures.js';

const digest = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex').slice(0, 16);
const CATEGORY = '导出产物';

/** PNG 的 IHDR 颜色类型：6 = RGBA（真透明）。 */
function pngColorType(buffer: Buffer): number | undefined {
  if (buffer.length < 26) return undefined;
  if (buffer.readUInt32BE(0) !== 0x89504e47) return undefined;
  return buffer[25];
}

/** 全部 IDAT 载荷拼接：内嵌文本块不改图像数据，像素级的比较就比它。 */
function pngImageData(buffer: Buffer): Buffer | undefined {
  if (buffer.readUInt32BE(0) !== 0x89504e47) return undefined;
  const parts: Buffer[] = [];
  let offset = 8;
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    if (buffer.toString('ascii', offset + 4, offset + 8) === 'IDAT') {
      parts.push(buffer.subarray(offset + 8, offset + 8 + length));
    }
    offset += length + 12;
  }
  return Buffer.concat(parts);
}

export function exportScenarios(): Scenario[] {
  return [
    {
      id: 'export-embed-data',
      category: CATEGORY,
      name: '内嵌数据：PNG 取出后重渲染逐字节一致',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('export-embed-data.json', {
          type: 'Process',
          data: TYPE_FIXTURES.Process.data,
        });
        const dir = join(ctx.roundDir, '产物', CATEGORY);
        const embedded = join(dir, 'export-embed-data.png');
        const plain = join(dir, 'export-embed-data-plain.png');
        const recovered = join(dir, 'export-embed-data.json');

        const renderArgs = ['render', '--from', fixturePath, '-o', embedded, '--embed-data'];
        const renderRun = await ctx.runCli(renderArgs);
        const plainArgs = ['render', '--from', fixturePath, '-o', plain];
        const plainRun = await ctx.runCli(plainArgs);
        const extractArgs = ['extract', embedded, '-o', recovered];
        const extractRun = await ctx.runCli(extractArgs);

        const rerender = join(dir, 'export-embed-data-rerender.png');
        const rerenderArgs = ['render', '--from', recovered, '-o', rerender];
        const rerenderRun = await ctx.runCli(rerenderArgs);

        const log = await ctx.writeLog(
          'export-embed-data',
          [
            formatLog('render --embed-data', renderRun, renderArgs),
            formatLog('render', plainRun, plainArgs),
            formatLog('extract', extractRun, extractArgs),
            formatLog('render --from', rerenderRun, rerenderArgs),
          ].join('\n'),
        );

        const embeddedPng = await readFile(embedded).catch(() => undefined);
        const plainPng = await readFile(plain).catch(() => undefined);
        const rerenderPng = await readFile(rerender).catch(() => undefined);
        const recoveredJson = await readFile(recovered, 'utf8').catch(() => undefined);

        let payload: { type?: string; data?: { title?: string } } | undefined;
        try {
          payload = JSON.parse(recoveredJson ?? '');
        } catch {
          payload = undefined;
        }

        const artifacts: string[] = [];
        if (embeddedPng) artifacts.push(await ctx.writeArtifact(CATEGORY, 'export-embed-data.png', embeddedPng));
        if (recoveredJson) artifacts.push(await ctx.writeArtifact(CATEGORY, 'export-embed-data.json', recoveredJson));

        return {
          checks: [
            check('渲染退出码为 0', renderRun.exitCode === 0, renderRun.stderr.trim()),
            check('extract 退出码为 0', extractRun.exitCode === 0, extractRun.stderr.trim()),
            check('重渲染退出码为 0', rerenderRun.exitCode === 0, rerenderRun.stderr.trim()),
            check('取回的 JSON 含图表类型', payload?.type === 'Process', JSON.stringify(payload?.type)),
            check(
              '取回的 JSON 含标题',
              payload?.data?.title === (TYPE_FIXTURES.Process.data.title as string),
            ),
            check(
              '内嵌数据不改变像素（IDAT 一致）',
              embeddedPng !== undefined &&
                plainPng !== undefined &&
                digest(pngImageData(embeddedPng) ?? Buffer.alloc(0)) === digest(pngImageData(plainPng) ?? Buffer.alloc(0)),
            ),
            check(
              '取回后重渲染与原始逐字节一致',
              rerenderPng !== undefined && plainPng !== undefined && digest(rerenderPng) === digest(plainPng),
            ),
          ],
          artifacts,
          logs: [log],
        };
      },
    },
    {
      id: 'export-transparent',
      category: CATEGORY,
      name: '透明底：PNG 是 RGBA，SVG 不画背景',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('export-transparent.json', {
          type: 'Process',
          data: TYPE_FIXTURES.Process.data,
        });
        const target = join(ctx.roundDir, '产物', CATEGORY, 'export-transparent.png');
        const args = ['render', '--from', fixturePath, '-o', target, '--transparent'];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('export-transparent', formatLog('export-transparent', run, args));

        const png = await readFile(target).catch(() => undefined);
        const svgRun = await ctx.runCli(['render', '--from', fixturePath, '--transparent']);
        const svg = svgRun.stdout;

        const artifacts: string[] = [];
        if (png) artifacts.push(await ctx.writeArtifact(CATEGORY, 'export-transparent.png', png));
        artifacts.push(await ctx.writeArtifact(CATEGORY, 'export-transparent.svg', svg));

        return {
          checks: [
            check('退出码为 0', run.exitCode === 0, run.stderr.trim()),
            check('PNG 颜色类型为 RGBA', pngColorType(png ?? Buffer.alloc(0)) === 6, String(pngColorType(png ?? Buffer.alloc(0)))),
            check('SVG 不含背景矩形', !/<rect[^>]*fill="#ffffff"/.test(svg)),
            check('画布尺寸不变', pngSize(png ?? Buffer.alloc(0))?.width === 1280),
          ],
          artifacts,
          logs: [log],
        };
      },
    },
    {
      id: 'export-embed-fonts',
      category: CATEGORY,
      name: '字体内嵌：SVG 带 @font-face，未开启时没有',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('export-embed-fonts.json', {
          type: 'Process',
          data: TYPE_FIXTURES.Process.data,
        });
        const embeddedRun = await ctx.runCli(['render', '--from', fixturePath, '--embed-fonts']);
        const plainRun = await ctx.runCli(['render', '--from', fixturePath]);
        const log = await ctx.writeLog(
          'export-embed-fonts',
          `${formatLog('embed-fonts', embeddedRun, ['render', '--from', fixturePath, '--embed-fonts'])}\n${formatLog('plain', plainRun, ['render', '--from', fixturePath])}`,
        );

        const embedded = embeddedRun.stdout;
        const plain = plainRun.stdout;
        const artifacts = [
          await ctx.writeArtifact(CATEGORY, 'export-embed-fonts.svg', embedded),
          await ctx.writeArtifact(CATEGORY, 'export-embed-fonts-plain.svg', plain),
        ];

        return {
          checks: [
            check('内嵌后含 @font-face', embedded.includes('@font-face')),
            check('内嵌后含 base64 字体载荷', /base64,[A-Za-z0-9+/=]{1000,}/.test(embedded)),
            check('未开启时不含 @font-face', !plain.includes('@font-face')),
            check('内嵌后体积显著变大', embedded.length > plain.length * 5, `${plain.length} → ${embedded.length}`),
          ],
          artifacts,
          logs: [log],
        };
      },
    },
    {
      id: 'export-border',
      category: CATEGORY,
      name: '留白：画布尺寸不变，内容区缩小',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('export-border.json', {
          type: 'Process',
          data: TYPE_FIXTURES.Process.data,
        });
        const dir = join(ctx.roundDir, '产物', CATEGORY);
        const plain = join(dir, 'export-border-plain.png');
        const bordered = join(dir, 'export-border.png');
        const plainRun = await ctx.runCli(['render', '--from', fixturePath, '-o', plain]);
        const borderRun = await ctx.runCli(['render', '--from', fixturePath, '-o', bordered, '--border', '80']);
        const log = await ctx.writeLog(
          'export-border',
          `${formatLog('plain', plainRun, ['render', '--from', fixturePath, '-o', plain])}\n${formatLog('border', borderRun, ['render', '--from', fixturePath, '-o', bordered, '--border', '80'])}`,
        );

        const plainPng = await readFile(plain).catch(() => undefined);
        const borderPng = await readFile(bordered).catch(() => undefined);
        const size = borderPng ? pngSize(borderPng) : undefined;

        const artifacts: string[] = [];
        if (borderPng) artifacts.push(await ctx.writeArtifact(CATEGORY, 'export-border.png', borderPng));

        return {
          checks: [
            check('退出码为 0', borderRun.exitCode === 0, borderRun.stderr.trim()),
            check('画布尺寸不变', size?.width === 1280 && size?.height === 720, size ? `${size.width}×${size.height}` : undefined),
            check(
              '内容区缩小：像素与默认不同',
              plainPng !== undefined && borderPng !== undefined && digest(plainPng) !== digest(borderPng),
            ),
          ],
          artifacts,
          logs: [log],
        };
      },
    },
  ];
}
