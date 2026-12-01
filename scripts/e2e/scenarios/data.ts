import { join } from 'node:path';
import type { Scenario } from '../types.js';
import { check, formatLog } from '../runner.js';

const CATEGORY = '数据契约';

export function dataScenarios(): Scenario[] {
  return [
    {
      id: 'data-repairs-visible',
      category: CATEGORY,
      name: '修复必须可观测：补 id / 裁文本 / 丢悬空边各报各的数',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('data-repairs-visible.json', {
          type: 'Process',
          data: {
            title: '待修复',
            items: [
              { id: '', label: '缺 id 的条目', description: 'x' },
              { id: 'a', label: 'L'.repeat(200) },
              { id: 'a', label: '重名的条目' },
            ],
          },
        });
        const target = join(ctx.roundDir, '产物', CATEGORY, 'data-repairs-visible.png');
        const args = ['render', '--from', fixturePath, '-o', target, '--json'];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('data-repairs-visible', formatLog('data-repairs-visible', run, args));

        let repairs: Record<string, number | boolean> | undefined;
        try {
          repairs = (JSON.parse(run.stdout) as { repairs?: Record<string, number | boolean> }).repairs;
        } catch {
          repairs = undefined;
        }

        return {
          checks: [
            check('退出码为 0', run.exitCode === 0, run.stderr.trim()),
            check('JSON 报告带 repairs 段', repairs !== undefined),
            check('补 id 计数为 1', repairs?.idsAssigned === 1, String(repairs?.idsAssigned)),
            check('截断计数为 1', repairs?.labelsTruncated === 1, String(repairs?.labelsTruncated)),
            check('重名计数为 1', repairs?.duplicateIds === 1, String(repairs?.duplicateIds)),
            check('标题兜底被记录', repairs?.titleDefaulted === false, String(repairs?.titleDefaulted)),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'data-dangling-edge',
      category: CATEGORY,
      name: '悬空边被丢弃并计数：不为不存在的节点造幽灵',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('data-dangling-edge.json', {
          type: 'Universal',
          data: {
            title: '悬空边',
            graphData: {
              nodes: [
                { id: 'a', label: 'A' },
                { id: 'b', label: 'B' },
              ],
              edges: [
                { from: 'a', to: 'b' },
                { from: 'b', to: '不存在' },
              ],
            },
          },
        });
        const target = join(ctx.roundDir, '产物', CATEGORY, 'data-dangling-edge.png');
        const args = ['render', '--from', fixturePath, '-o', target, '--json'];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('data-dangling-edge', formatLog('data-dangling-edge', run, args));

        let repairs: Record<string, number | boolean> | undefined;
        try {
          repairs = (JSON.parse(run.stdout) as { repairs?: Record<string, number | boolean> }).repairs;
        } catch {
          repairs = undefined;
        }

        return {
          checks: [
            check('退出码为 0', run.exitCode === 0, run.stderr.trim()),
            check('悬空边计数为 1', repairs?.danglingEdges === 1, String(repairs?.danglingEdges)),
          ],
          logs: [log],
        };
      },
    },
  ];
}
