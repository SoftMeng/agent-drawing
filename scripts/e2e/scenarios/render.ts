import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { DIAGRAM_TYPES } from '../../../src/core/charts/registry.js';
import type { Scenario } from '../types.js';
import { check, formatLog } from '../runner.js';
import { ARCHITECTURE_REFERENCE, EDGE_CASES, PALETTES, THEMES, TYPE_FIXTURES } from '../fixtures.js';
import { readPng, renderFixture } from './shared.js';

const digest = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex').slice(0, 16);

export function renderScenarios(): Scenario[] {
  const scenarios: Scenario[] = [];

  for (const type of DIAGRAM_TYPES) {
    const id = `type-${type.toLowerCase()}`;
    scenarios.push({
      id,
      category: '图表类型',
      name: `${type} 渲染`,
      async run(ctx) {
        const outcome = await renderFixture(ctx, {
          id,
          category: '图表类型',
          type,
          fixture: TYPE_FIXTURES[type],
        });
        return { checks: outcome.checks, artifacts: outcome.artifacts, logs: outcome.logs };
      },
    });
  }

  {
    const id = 'type-architecture-reference';
    scenarios.push({
      id,
      category: '图表类型',
      name: 'Architecture 参考结构：分区 2×2 分组 + 纵向清单 + 通栏',
      async run(ctx) {
        const outcome = await renderFixture(ctx, {
          id,
          category: '图表类型',
          type: 'Architecture',
          fixture: ARCHITECTURE_REFERENCE,
        });
        return { checks: outcome.checks, artifacts: outcome.artifacts, logs: outcome.logs };
      },
    });
  }

  for (const theme of THEMES) {
    const id = `theme-${theme}`;
    scenarios.push({
      id,
      category: '主题',
      name: `${theme} 主题`,
      async run(ctx) {
        const outcome = await renderFixture(ctx, {
          id,
          category: '主题',
          type: 'Process',
          fixture: TYPE_FIXTURES.Process,
          extraArgs: ['--theme', theme],
        });
        return { checks: outcome.checks, artifacts: outcome.artifacts, logs: outcome.logs };
      },
    });
  }

  scenarios.push({
    id: 'theme-distinct',
    category: '主题',
    name: '四套主题产出互不相同',
    async run(ctx) {
      const hashes = new Map<string, string>();
      {
    const id = 'type-architecture-reference';
    scenarios.push({
      id,
      category: '图表类型',
      name: 'Architecture 参考结构：分区 2×2 分组 + 纵向清单 + 通栏',
      async run(ctx) {
        const outcome = await renderFixture(ctx, {
          id,
          category: '图表类型',
          type: 'Architecture',
          fixture: ARCHITECTURE_REFERENCE,
        });
        return { checks: outcome.checks, artifacts: outcome.artifacts, logs: outcome.logs };
      },
    });
  }

  for (const theme of THEMES) {
        const png = await readPng(join(ctx.roundDir, '产物', '主题', `theme-${theme}.png`));
        if (png) hashes.set(theme, digest(png));
      }
      const distinct = new Set(hashes.values());
      return {
        checks: [
          check('四套主题均已产出', hashes.size === THEMES.length),
          check('四套主题产出互不相同', distinct.size === hashes.size, `${distinct.size}/${hashes.size} 种不同`),
        ],
      };
    },
  });

  for (const palette of PALETTES) {
    const id = `palette-${palette}`;
    scenarios.push({
      id,
      category: '配色',
      name: `配色 ${palette}`,
      async run(ctx) {
        const outcome = await renderFixture(ctx, {
          id,
          category: '配色',
          type: 'Process',
          fixture: TYPE_FIXTURES.Process,
          extraArgs: ['--palette', String(palette)],
        });
        return { checks: outcome.checks, artifacts: outcome.artifacts, logs: outcome.logs };
      },
    });
  }

  scenarios.push({
    id: 'palette-distinct',
    category: '配色',
    name: '五组配色产出互不相同',
    async run(ctx) {
      const hashes = new Map<string, string>();
      for (const palette of PALETTES) {
        const png = await readPng(join(ctx.roundDir, '产物', '配色', `palette-${palette}.png`));
        if (png) hashes.set(String(palette), digest(png));
      }
      const distinct = new Set(hashes.values());
      return {
        checks: [
          check('五组配色均已产出', hashes.size === PALETTES.length),
          check('五组配色产出互不相同', distinct.size === hashes.size, `${distinct.size}/${hashes.size} 种不同`),
        ],
      };
    },
  });

  return scenarios;
}

export function edgeScenarios(): Scenario[] {
  return EDGE_CASES.map((edge) => ({
    id: edge.id,
    category: '边界与错误',
    name: edge.name,
    async run(ctx) {
      const outcome = await renderFixture(ctx, {
        id: edge.id,
        category: '边界与错误',
        type: edge.expectedType,
        fixture: { file: `${edge.id}.json`, data: edge.data },
      });
      return { checks: outcome.checks, artifacts: outcome.artifacts, logs: outcome.logs };
    },
  }));
}

export function errorScenarios(): Scenario[] {
  return [
    {
      id: 'err-invalid-type',
      category: '边界与错误',
      name: '非法 --type 必须报错',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('err-invalid-type.json', {
          type: 'Process',
          data: TYPE_FIXTURES.Process.data,
        });
        const args = ['render', '--from', fixturePath, '--type', 'Nope', '-o', join(ctx.roundDir, '产物', '边界与错误', 'err-invalid-type.png')];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('err-invalid-type', formatLog('err-invalid-type', run, args));
        return {
          checks: [
            check('退出码非 0', run.exitCode !== 0),
            check('报错信息指明非法类型', run.stderr.includes('无效的 --type'), run.stderr.trim().slice(0, 160)),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'err-no-provider',
      category: '边界与错误',
      name: '缺少 AI 凭据必须报错',
      async run(ctx) {
        const args = ['render', '任意描述', '-o', join(ctx.roundDir, '产物', '边界与错误', 'err-no-provider.png')];
        const run = await ctx.runCli(args, {
          env: {
            ANTHROPIC_API_KEY: undefined,
            MY_ANTHROPIC_API_KEY: undefined,
            GOOGLE_GENERATIVE_AI_API_KEY: undefined,
            OPENAI_API_KEY: undefined,
            MY_OPENAI_API_KEY: undefined,
            MY_OPENAI_PROXY_URL: undefined,
            AGENT_DRAW_PROVIDER: undefined,
          },
        });
        const log = await ctx.writeLog('err-no-provider', formatLog('err-no-provider', run, args));
        return {
          checks: [
            check('退出码非 0', run.exitCode !== 0),
            check('报错信息指明缺少凭据', run.stderr.includes('未找到可用的 AI provider'), run.stderr.trim().slice(0, 160)),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'err-empty-data',
      category: '边界与错误',
      name: '空数据必须报错而非出空白图',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('err-empty-data.json', {
          type: 'Process',
          data: { title: '空数据', items: [] },
        });
        const target = join(ctx.roundDir, '产物', '边界与错误', 'err-empty-data.png');
        const args = ['render', '--from', fixturePath, '-o', target];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('err-empty-data', formatLog('err-empty-data', run, args));
        const produced = await readPng(target);
        return {
          checks: [
            check('退出码非 0', run.exitCode !== 0),
            check('报错信息指明无内容', run.stderr.includes('没有可绘制的内容'), run.stderr.trim().slice(0, 160)),
            check('错误分类为数据不可用', run.stderr.includes('[数据不可用]'), run.stderr.trim().slice(0, 160)),
            check('未产出空白图片', produced === undefined),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'err-layout-cycle',
      category: '边界与错误',
      name: '排版失败必须与数据不可用区分开',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('err-layout-cycle.json', {
          type: 'Sankey',
          data: {
            title: '成环的流向',
            graphData: {
              nodes: [
                { id: 'a', label: 'A', value: 1 },
                { id: 'b', label: 'B', value: 1 },
                { id: 'c', label: 'C', value: 1 },
              ],
              edges: [
                { from: 'a', to: 'b' },
                { from: 'b', to: 'c' },
                { from: 'c', to: 'a' },
              ],
            },
          },
        });
        const target = join(ctx.roundDir, '产物', '边界与错误', 'err-layout-cycle.png');
        const args = ['render', '--from', fixturePath, '-o', target];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('err-layout-cycle', formatLog('err-layout-cycle', run, args));
        const produced = await readPng(target);
        return {
          checks: [
            check('退出码非 0', run.exitCode !== 0),
            check('错误分类为排版失败', run.stderr.includes('[排版失败]'), run.stderr.trim().slice(0, 160)),
            check('未与数据不可用混淆', !run.stderr.includes('[数据不可用]')),
            check('未产出图片', produced === undefined),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'err-missing-file',
      category: '边界与错误',
      name: '输入文件不存在必须报错',
      async run(ctx) {
        const args = ['render', '--from', join(ctx.roundDir, '不存在的文件.json'), '-o', join(ctx.roundDir, '产物', '边界与错误', 'err-missing-file.png')];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('err-missing-file', formatLog('err-missing-file', run, args));
        return {
          checks: [
            check('退出码非 0', run.exitCode !== 0),
            check('报错信息指明文件问题', run.stderr.length > 0, run.stderr.trim().slice(0, 160)),
          ],
          logs: [log],
        };
      },
    },
  ];
}

export function reproducibilityScenarios(): Scenario[] {
  return [
    {
      id: 'repro-same-seed',
      category: '可复现性',
      name: '同 seed 两次渲染字节一致',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('repro.json', {
          type: 'Process',
          data: TYPE_FIXTURES.Process.data,
        });
        const first = join(ctx.roundDir, '产物', '可复现性', 'repro-seed-42-a.png');
        const second = join(ctx.roundDir, '产物', '可复现性', 'repro-seed-42-b.png');
        const args = ['render', '--from', fixturePath, '--theme', 'napkin', '--seed', '42'];
        const runA = await ctx.runCli([...args, '-o', first]);
        const runB = await ctx.runCli([...args, '-o', second]);
        const log = await ctx.writeLog('repro-same-seed', `${formatLog('a', runA, [...args, '-o', first])}\n${formatLog('b', runB, [...args, '-o', second])}`);
        const pngA = await readPng(first);
        const pngB = await readPng(second);
        return {
          checks: [
            check('两次渲染均成功', runA.exitCode === 0 && runB.exitCode === 0),
            check('两次产出字节完全一致', Boolean(pngA && pngB && digest(pngA) === digest(pngB))),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'repro-different-seed',
      category: '可复现性',
      name: '不同 seed 产出不同',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('repro.json', {
          type: 'Process',
          data: TYPE_FIXTURES.Process.data,
        });
        const first = join(ctx.roundDir, '产物', '可复现性', 'repro-seed-1.png');
        const second = join(ctx.roundDir, '产物', '可复现性', 'repro-seed-2.png');
        const base = ['render', '--from', fixturePath, '--theme', 'napkin'];
        const runA = await ctx.runCli([...base, '--seed', '1', '-o', first]);
        const runB = await ctx.runCli([...base, '--seed', '2', '-o', second]);
        const log = await ctx.writeLog('repro-different-seed', `${formatLog('a', runA, [...base, '--seed', '1'])}\n${formatLog('b', runB, [...base, '--seed', '2'])}`);
        const pngA = await readPng(first);
        const pngB = await readPng(second);
        return {
          checks: [
            check('两次渲染均成功', runA.exitCode === 0 && runB.exitCode === 0),
            check('不同 seed 产出不同', Boolean(pngA && pngB && digest(pngA) !== digest(pngB))),
          ],
          logs: [log],
        };
      },
    },
  ];
}
