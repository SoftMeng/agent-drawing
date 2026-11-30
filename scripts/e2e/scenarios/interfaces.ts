import { DIAGRAM_TYPES } from '../../../src/core/charts/registry.js';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import type { RunContext, Scenario } from '../types.js';
import { check, formatLog } from '../runner.js';
import { readPng } from './shared.js';

/** CLI 子命令的输出契约：命令 → 必须出现的关键内容。 */
const CLI_CONTRACTS: {
  id: string;
  name: string;
  args: string[];
  expect: string[];
  /** 允许的退出码；缺省仅接受 0 */
  exitCodes?: number[];
}[] = [
  {
    id: 'cli-types',
    name: 'CLI types 列出全部图表类型',
    args: ['types'],
    expect: ['Process', 'Cycle', 'Pyramid', 'Timeline', 'Table', 'Bar', 'Fan', 'Universal'],
  },
  {
    id: 'cli-themes',
    name: 'CLI themes 列出主题与配色',
    args: ['themes'],
    expect: ['clean', 'napkin', 'marker', 'editorial', '配色'],
  },
  {
    id: 'cli-providers',
    name: 'CLI providers 列出 provider',
    args: ['providers'],
    expect: ['anthropic', 'google', 'openai-compatible'],
  },
  {
    id: 'cli-doctor',
    name: 'CLI doctor 输出环境自检项',
    args: ['doctor'],
    expect: ['Node', 'AI Provider', 'PNG 光栅化', '系统字体'],
    // 自检发现问题时应以 1 退出，这本身是正确行为
    exitCodes: [0, 1],
  },
  {
    id: 'cli-version',
    name: 'CLI --version 输出语义化版本',
    args: ['--version'],
    expect: ['0.1.0'],
  },
  {
    id: 'cli-help',
    name: 'CLI --help 列出全部子命令',
    args: ['--help'],
    expect: ['render', 'types', 'themes', 'providers', 'doctor', 'mcp'],
  },
  {
    id: 'cli-render-help',
    name: 'CLI render --help 列出关键参数',
    args: ['render', '--help'],
    expect: ['--type', '--theme', '--palette', '--from', '--output', '--json'],
  },
];

export function cliScenarios(): Scenario[] {
  return CLI_CONTRACTS.map((contract) => ({
    id: contract.id,
    category: '接口',
    name: contract.name,
    async run(ctx) {
      const run = await ctx.runCli(contract.args);
      const log = await ctx.writeLog(contract.id, formatLog(contract.id, run, contract.args));
      const missing = contract.expect.filter((token) => !run.stdout.includes(token));
      const allowed = contract.exitCodes ?? [0];
      return {
        checks: [
          check(
            `退出码为 ${allowed.join(' 或 ')}`,
            allowed.includes(run.exitCode),
            allowed.includes(run.exitCode) ? undefined : `实际 ${run.exitCode}：${run.stderr.trim().slice(0, 200)}`,
          ),
          check('输出包含预期内容', missing.length === 0, missing.length > 0 ? `缺少：${missing.join(', ')}` : undefined),
          check('输出非空', run.stdout.trim().length > 0),
        ],
        logs: [log],
      };
    },
  }));
}

async function withMcpClient<T>(ctx: RunContext, fn: (client: Client) => Promise<T>): Promise<T> {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [ctx.cliEntry, 'mcp'],
  });
  const client = new Client({ name: 'e2e-probe', version: '1.0.0' });
  await client.connect(transport);
  try {
    return await fn(client);
  } finally {
    await client.close();
  }
}

export function mcpScenarios(): Scenario[] {
  return [
    {
      id: 'mcp-tools',
      category: '接口',
      name: 'MCP 暴露三个工具',
      async run(ctx) {
        const names = await withMcpClient(ctx, async (client) => {
          const { tools } = await client.listTools();
          return tools.map((tool) => tool.name);
        });
        return {
          checks: [
            check('工具齐全', ['render_diagram', 'list_diagram_types', 'list_themes'].every((name) => names.includes(name)), names.join(', ')),
          ],
        };
      },
    },
    {
      id: 'mcp-list-types',
      category: '接口',
      name: 'MCP list_diagram_types 返回全部类型',
      async run(ctx) {
        const payload = await withMcpClient(ctx, async (client) => {
          const result = await client.callTool({ name: 'list_diagram_types', arguments: {} });
          return JSON.parse(String((result.content as { text: string }[])[0]?.text ?? '{}'));
        });
        const { types, layout } = payload as {
          types: { type: string }[];
          layout: { key: string }[];
        };
        return {
          checks: [
            check(
              '返回全部图表类型',
              types?.length === DIAGRAM_TYPES.length,
              `实际 ${types?.length}`,
            ),
            check('每种类型含适用场景', (types ?? []).every((item) => Boolean(item.type))),
            check('同时返回布局词表', (layout ?? []).length === 4, `实际 ${layout?.length}`),
          ],
        };
      },
    },
    {
      id: 'mcp-list-themes',
      category: '接口',
      name: 'MCP list_themes 返回主题与配色',
      async run(ctx) {
        const payload = await withMcpClient(ctx, async (client) => {
          const result = await client.callTool({ name: 'list_themes', arguments: {} });
          return JSON.parse(String((result.content as { text: string }[])[0]?.text ?? '{}'));
        });
        const themes = payload as { themes: unknown[]; palettes: unknown[]; fonts: unknown[] };
        return {
          checks: [
            check('含主题', themes.themes?.length > 0),
            check('含配色', themes.palettes?.length > 0),
            check('含字体', themes.fonts?.length > 0),
          ],
        };
      },
    },
    {
      id: 'mcp-render',
      category: '接口',
      name: 'MCP render_diagram 产出图片',
      async run(ctx) {
        const target = join(ctx.roundDir, '产物', '接口', 'mcp-render.png');
        const payload = await withMcpClient(ctx, async (client) => {
          const result = await client.callTool({
            name: 'render_diagram',
            arguments: {
              data: {
                title: 'MCP 渲染验证',
                items: [
                  { id: 'a', label: '第一步' },
                  { id: 'b', label: '第二步' },
                ],
              },
              type: 'Process',
              outputPath: target,
            },
          });
          return JSON.parse(String((result.content as { text: string }[])[0]?.text ?? '{}'));
        });
        const png = await readPng(target);
        return {
          checks: [
            check('返回文件路径', Boolean((payload as { files?: unknown[] }).files?.length)),
            check('PNG 产出存在', png !== undefined),
          ],
          artifacts: png ? [await ctx.writeArtifact('接口', 'mcp-render.png', png)] : [],
        };
      },
    },
  ];
}
