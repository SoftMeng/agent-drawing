import { mkdtemp, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createMcpServer } from '../../src/mcp/server.js';
import { DIAGRAM_TYPES } from '../../src/core/charts/registry.js';

const server = createMcpServer();
const client = new Client({ name: 'test-client', version: '1.0.0' });
const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

await server.connect(serverTransport);
await client.connect(clientTransport);

afterAll(async () => {
  await client.close();
  await server.close();
});

describe('MCP Server', () => {
  it('暴露三个工具', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual([
      'list_diagram_types',
      'list_themes',
      'render_diagram',
    ]);
  });

  it('list_diagram_types 返回全部类型与布局词表', async () => {
    const result = await client.callTool({ name: 'list_diagram_types', arguments: {} });
    expect(result.isError).toBeFalsy();
    const payload = JSON.parse(toolText(result)) as { types: { type: string }[]; layout: { key: string }[] };
    expect(payload.types.map((entry) => entry.type)).toEqual([...DIAGRAM_TYPES]);
    expect(payload.layout.map((entry) => entry.key)).toEqual([
      'density',
      'direction',
      'emphasis',
      'nodeSizes',
    ]);
  });

  it('list_themes 返回主题与配色', async () => {
    const result = await client.callTool({ name: 'list_themes', arguments: {} });
    expect(result.isError).toBeFalsy();
    const payload = JSON.parse(toolText(result)) as { themes: unknown[]; palettes: unknown[] };
    expect(payload.themes.length).toBeGreaterThan(0);
    expect(payload.palettes.length).toBeGreaterThan(0);
  });

  it('render_diagram 从结构化数据产出图片', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'agent-draw-test-'));
    const outputPath = join(dir, 'out.png');

    const result = await client.callTool({
      name: 'render_diagram',
      arguments: {
        data: {
          title: 'MCP 渲染测试',
          items: [
            { id: 'a', label: '第一步' },
            { id: 'b', label: '第二步' },
          ],
        },
        type: 'Process',
        outputPath,
      },
    });

    expect(result.isError).toBeFalsy();
    const info = await stat(outputPath);
    expect(info.size).toBeGreaterThan(0);
  });

  it('render_diagram 接受布局意图', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'agent-draw-test-'));
    const outputPath = join(dir, 'layout.png');

    const result = await client.callTool({
      name: 'render_diagram',
      arguments: {
        data: {
          title: '布局意图测试',
          items: [
            { id: 'a', label: '第一步' },
            { id: 'b', label: '第二步' },
          ],
        },
        type: 'Process',
        layout: { density: 'compact', emphasis: ['a'] },
        outputPath,
      },
    });

    expect(result.isError).toBeFalsy();
    const info = await stat(outputPath);
    expect(info.size).toBeGreaterThan(0);
  });

  it('render_diagram 缺少输入时返回错误而不是崩溃', async () => {
    const result = await client.callTool({
      name: 'render_diagram',
      arguments: { data: { title: '空数据', items: [] } },
    });
    expect(result.isError).toBe(true);
  });
});

function toolText(result: unknown): string {
  const content = (result as { content?: unknown }).content as { type: string; text: string }[] | undefined;
  return content?.[0]?.text ?? '';
}
