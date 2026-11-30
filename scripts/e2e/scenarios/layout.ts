import { createHash } from 'node:crypto';
import { join } from 'node:path';
import type { DiagramType } from '../../../src/core/charts/registry.js';
import type { Scenario } from '../types.js';
import { check, formatLog } from '../runner.js';
import { TYPE_FIXTURES } from '../fixtures.js';
import { readPng } from './shared.js';

const CATEGORY = '布局意图';

const digest = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex').slice(0, 16);

/** 焦点框以独立 <g> 绘制，计数即强调节点数。 */
const countFrames = (svg: string) => (svg.match(/<g transform="translate\(/g) ?? []).length;

interface Rendered {
  png?: Buffer;
  svg: string;
  exitCode: number;
  stderr: string;
  log: string;
}

/** 用同一份输入按不同布局意图各渲染一次，产物与日志落盘。 */
async function renderWith(
  ctx: Parameters<Scenario['run']>[0],
  options: { id: string; type: DiagramType; args: string[] },
): Promise<Rendered> {
  const fixture = TYPE_FIXTURES[options.type];
  const fixturePath = await ctx.writeFixture(fixture.file, { type: options.type, data: fixture.data });
  const pngPath = join(ctx.roundDir, '产物', CATEGORY, `${options.id}.png`);
  const args = ['render', '--from', fixturePath, '-o', pngPath, '--json', ...options.args];

  const run = await ctx.runCli(args);
  const log = await ctx.writeLog(options.id, formatLog(options.id, run, args));
  const png = await readPng(pngPath);
  const svgRun = await ctx.runCli(['render', '--from', fixturePath, ...options.args]);

  await ctx.writeArtifact(CATEGORY, `${options.id}.png`, png ?? '');
  await ctx.writeArtifact(CATEGORY, `${options.id}.svg`, svgRun.stdout);

  return { png, svg: svgRun.stdout, exitCode: run.exitCode, stderr: run.stderr, log };
}

export function layoutScenarios(): Scenario[] {
  const scenarios: Scenario[] = [];

  scenarios.push({
    id: 'layout-density',
    category: CATEGORY,
    name: 'density 改变排版疏密',
    async run(ctx) {
      const base = await renderWith(ctx, { id: 'layout-density-base', type: 'Process', args: [] });
      const compact = await renderWith(ctx, { id: 'layout-density-compact', type: 'Process', args: ['--density', 'compact'] });
      const spacious = await renderWith(ctx, { id: 'layout-density-spacious', type: 'Process', args: ['--density', 'spacious'] });

      const baseHash = base.png ? digest(base.png) : '';
      const compactHash = compact.png ? digest(compact.png) : '';
      const spaciousHash = spacious.png ? digest(spacious.png) : '';

      return {
        checks: [
          check('三档密度均渲染成功', [base, compact, spacious].every((item) => item.exitCode === 0)),
          check('compact 与默认排布不同', compactHash !== '' && compactHash !== baseHash),
          check('spacious 与默认排布不同', spaciousHash !== '' && spaciousHash !== baseHash),
          check('compact 与 spacious 互不相同', compactHash !== spaciousHash),
        ],
        artifacts: [
          '产物/布局意图/layout-density-base.png',
          '产物/布局意图/layout-density-compact.png',
          '产物/布局意图/layout-density-spacious.png',
        ],
        logs: [base.log, compact.log, spacious.log],
      };
    },
  });

  scenarios.push({
    id: 'layout-direction',
    category: CATEGORY,
    name: 'direction 改变主流向',
    async run(ctx) {
      const base = await renderWith(ctx, { id: 'layout-direction-base', type: 'Timeline', args: [] });
      const vertical = await renderWith(ctx, { id: 'layout-direction-vertical', type: 'Timeline', args: ['--direction', 'vertical'] });

      const baseHash = base.png ? digest(base.png) : '';
      const verticalHash = vertical.png ? digest(vertical.png) : '';

      return {
        checks: [
          check('纵向时间轴渲染成功', vertical.exitCode === 0, vertical.stderr.trim()),
          check('纵向与默认走向不同', verticalHash !== '' && verticalHash !== baseHash),
        ],
        artifacts: ['产物/布局意图/layout-direction-base.png', '产物/布局意图/layout-direction-vertical.png'],
        logs: [base.log, vertical.log],
      };
    },
  });

  scenarios.push({
    id: 'layout-emphasis',
    category: CATEGORY,
    name: 'emphasis 突出指定条目',
    async run(ctx) {
      const base = await renderWith(ctx, { id: 'layout-emphasis-base', type: 'Process', args: [] });
      const emphasized = await renderWith(ctx, { id: 'layout-emphasis-on', type: 'Process', args: ['--emphasis', 'b'] });

      return {
        checks: [
          check('带 emphasis 渲染成功', emphasized.exitCode === 0, emphasized.stderr.trim()),
          check('产出与默认排布不同', Boolean(emphasized.png && base.png && digest(emphasized.png) !== digest(base.png))),
          check('强调节点描边被强化', emphasized.svg.includes('stroke-width="2.4"')),
          check('强调节点带焦点框', countFrames(emphasized.svg) > countFrames(base.svg)),
        ],
        artifacts: ['产物/布局意图/layout-emphasis-base.png', '产物/布局意图/layout-emphasis-on.png'],
        logs: [base.log, emphasized.log],
      };
    },
  });

  scenarios.push({
    id: 'layout-emphasis-bar',
    category: CATEGORY,
    name: 'emphasis 在条形图中压低其余条目',
    async run(ctx) {
      const base = await renderWith(ctx, { id: 'layout-emphasis-bar-base', type: 'Bar', args: [] });
      const emphasized = await renderWith(ctx, { id: 'layout-emphasis-bar-on', type: 'Bar', args: ['--emphasis', 'b'] });

      return {
        checks: [
          check('带 emphasis 渲染成功', emphasized.exitCode === 0, emphasized.stderr.trim()),
          check('产出与默认排布不同', Boolean(emphasized.png && base.png && digest(emphasized.png) !== digest(base.png))),
          check('其余条目被压低', emphasized.svg.includes('opacity="0.5"') && emphasized.svg.includes('opacity="0.35"')),
        ],
        artifacts: ['产物/布局意图/layout-emphasis-bar-base.png', '产物/布局意图/layout-emphasis-bar-on.png'],
        logs: [base.log, emphasized.log],
      };
    },
  });

  scenarios.push({
    id: 'layout-node-size',
    category: CATEGORY,
    name: 'node-size 改变节点尺寸',
    async run(ctx) {
      const base = await renderWith(ctx, { id: 'layout-node-size-base', type: 'Process', args: [] });
      const sized = await renderWith(ctx, { id: 'layout-node-size-wide', type: 'Process', args: ['--node-size', 'a=wide,tall'] });

      return {
        checks: [
          check('带 node-size 渲染成功', sized.exitCode === 0, sized.stderr.trim()),
          check('产出与默认排布不同', Boolean(sized.png && base.png && digest(sized.png) !== digest(base.png))),
        ],
        artifacts: ['产物/布局意图/layout-node-size-base.png', '产物/布局意图/layout-node-size-wide.png'],
        logs: [base.log, sized.log],
      };
    },
  });

  scenarios.push({
    id: 'layout-neutral',
    category: CATEGORY,
    name: '未给布局意图时产出不变',
    async run(ctx) {
      const base = await renderWith(ctx, { id: 'layout-neutral-base', type: 'Process', args: [] });
      const balanced = await renderWith(ctx, { id: 'layout-neutral-balanced', type: 'Process', args: ['--density', 'balanced'] });

      return {
        checks: [
          check('默认档位渲染成功', base.exitCode === 0 && balanced.exitCode === 0),
          check('balanced 与不传布局逐字节一致', Boolean(base.png && balanced.png && Buffer.compare(base.png, balanced.png) === 0)),
        ],
        artifacts: ['产物/布局意图/layout-neutral-base.png', '产物/布局意图/layout-neutral-balanced.png'],
        logs: [base.log, balanced.log],
      };
    },
  });

  scenarios.push({
    id: 'layout-invalid',
    category: CATEGORY,
    name: '非法档位被拒绝',
    async run(ctx) {
      const fixture = TYPE_FIXTURES.Process;
      const fixturePath = await ctx.writeFixture(fixture.file, { type: 'Process', data: fixture.data });
      const args = ['render', '--from', fixturePath, '--density', 'huge'];
      const run = await ctx.runCli(args);
      const log = await ctx.writeLog('layout-invalid', formatLog('layout-invalid', run, args));

      return {
        checks: [
          check('退出码非 0', run.exitCode !== 0, `实际 ${run.exitCode}`),
          check('错误信息给出可选档位', run.stderr.includes('compact') && run.stderr.includes('spacious'), run.stderr.trim().slice(0, 200)),
        ],
        logs: [log],
      };
    },
  });

  scenarios.push({
    id: 'layout-vocabulary',
    category: CATEGORY,
    name: 'layout 命令列出布局词表',
    async run(ctx) {
      const run = await ctx.runCli(['layout', '--json']);
      const log = await ctx.writeLog('layout-vocabulary', formatLog('layout-vocabulary', run, ['layout', '--json']));

      let entries: { key: string; values: string }[] = [];
      try {
        entries = JSON.parse(run.stdout);
      } catch {
        /* 解析失败时下面的检查会捕获 */
      }

      return {
        checks: [
          check('退出码为 0', run.exitCode === 0, run.stderr.trim()),
          check('词表包含四个字段', entries.map((entry) => entry.key).join(',') === 'density,direction,emphasis,nodeSizes', entries.map((entry) => entry.key).join(',')),
          check('词表列出密度档位', entries.find((entry) => entry.key === 'density')?.values.includes('compact') === true),
        ],
        logs: [log],
      };
    },
  });

  return scenarios;
}
