import type { Scenario } from '../types.js';
import { check, formatLog } from '../runner.js';
import { TYPE_FIXTURES } from '../fixtures.js';

/** 节点分组：renderNode 输出的 `<g transform="translate(x, y)"><path ...`，序号徽标以 <circle 开头会被排除。 */
function nodeGroups(svg: string): { x: number; y: number }[] {
  return [...svg.matchAll(/<g transform="translate\((-?[\d.]+), (-?[\d.]+)\)"><path/g)].map((match) => ({
    x: Number(match[1]),
    y: Number(match[2]),
  }));
}

/** 标题层：`<text ...>多个 <tspan>…</tspan></text>`，取拼合后的文案与基线坐标。 */
function textLabels(svg: string): { text: string; x: number; y: number }[] {
  return [...svg.matchAll(/<text([^>]*)>(.*?)<\/text>/g)].map((match) => {
    const attrs = match[1] ?? '';
    const text = [...(match[2] ?? '').matchAll(/<tspan[^>]*>([^<]*)<\/tspan>/g)]
      .map((run) => run[1] ?? '')
      .join('');
    return {
      x: Number(/x="(-?[\d.]+)"/.exec(attrs)?.[1] ?? 0),
      y: Number(/y="(-?[\d.]+)"/.exec(attrs)?.[1] ?? 0),
      text,
    };
  });
}

/** 卡片文字：按 `<g transform="translate(` 切块，块内文字拼起来（标签可能折行）。 */
function cardTexts(svg: string): string[] {
  return svg
    .split('<g transform="translate(')
    .slice(1)
    .map((block) =>
      [...block.matchAll(/<text[^>]*>(.*?)<\/text>/g)]
        .map((match) =>
          [...(match[1] ?? '').matchAll(/<tspan[^>]*>([^<]*)<\/tspan>/g)]
            .map((run) => run[1] ?? '')
            .join(''),
        )
        .join('')
        .replace(/\s+/g, ''),
    );
}

export function qualityScenarios(): Scenario[] {
  return [
    {
      id: 'quality-process-balance',
      category: '质量断言',
      name: 'Process 行均衡：各性行数差 ≤ 1',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('quality-process.json', {
          type: 'Process',
          data: TYPE_FIXTURES.Process.data,
        });
        const args = ['render', '--from', fixturePath];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('quality-process-balance', formatLog('quality-process-balance', run, args));

        const nodes = nodeGroups(run.stdout);
        const rows = new Map<number, number>();
        for (const node of nodes) {
          const row = [...rows.keys()].find((value) => Math.abs(value - node.y) < 1) ?? node.y;
          rows.set(row, (rows.get(row) ?? 0) + 1);
        }
        const counts = [...rows.values()];
        const spread = counts.length > 0 ? Math.max(...counts) - Math.min(...counts) : 0;

        return {
          checks: [
            check('节点全部渲染', nodes.length === TYPE_FIXTURES.Process.data.items.length, `${nodes.length} 个`),
            check('各性行数差 ≤ 1', spread <= 1, `分布 ${counts.join('/')}`),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'quality-contrast',
      category: '质量断言',
      name: '深色填充节点的文字为浅色',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('quality-contrast.json', {
          type: 'Process',
          data: TYPE_FIXTURES.Process.data,
        });
        const args = ['render', '--from', fixturePath, '--palette', '4'];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('quality-contrast', formatLog('quality-contrast', run, args));

        const whiteText = [...run.stdout.matchAll(/<text[^>]*fill="#ffffff"/g)].length;
        return {
          checks: [check('深填充节点使用白色文字', whiteText >= 2, `${whiteText} 处`)],
          logs: [log],
        };
      },
    },
    {
      id: 'quality-cycle-arcs',
      category: '质量断言',
      name: 'Cycle 每条弧都有可见长度',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('quality-cycle.json', {
          type: 'Cycle',
          data: TYPE_FIXTURES.Cycle.data,
        });
        const args = ['render', '--from', fixturePath];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('quality-cycle-arcs', formatLog('quality-cycle-arcs', run, args));

        const arcs = [...run.stdout.matchAll(
          /<path d="M (-?[\d.]+) (-?[\d.]+) A [^"]*? (-?[\d.]+) (-?[\d.]+)"[^>]*marker-end/g,
        )].map((match) => ({
          x1: Number(match[1]),
          y1: Number(match[2]),
          x2: Number(match[3]),
          y2: Number(match[4]),
        }));
        const lengths = arcs.map((arc) => Math.hypot(arc.x2 - arc.x1, arc.y2 - arc.y1));
        const shortest = lengths.length > 0 ? Math.min(...lengths) : 0;

        return {
          checks: [
            check('弧数量与节点数一致', arcs.length === TYPE_FIXTURES.Cycle.data.items.length, `${arcs.length} 条`),
            check('最短弧 > 30px', shortest > 30, `最短 ${shortest.toFixed(1)}px`),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'quality-fan-hub',
      category: '质量断言',
      name: 'Fan 有中心枢纽且标题入画',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('quality-fan.json', {
          type: 'Fan',
          data: TYPE_FIXTURES.Fan.data,
        });
        const args = ['render', '--from', fixturePath];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('quality-fan-hub', formatLog('quality-fan-hub', run, args));

        const svg = run.stdout;
        const circles = [...svg.matchAll(/<circle[^>]*\bcx="(-?[\d.]+)"[^>]*\bcy="(-?[\d.]+)"[^>]*\br="([\d.]+)"/g)].map(
          (match) => ({ cx: Number(match[1]), cy: Number(match[2]), r: Number(match[3]) }),
        );
        const hub = circles.reduce((largest, circle) => (circle.r > largest.r ? circle : largest), {
          cx: 0,
          cy: 0,
          r: 0,
        });
        const texts = [...svg.matchAll(/<text[^>]*\bx="(-?[\d.]+)"[^>]*\by="(-?[\d.]+)"/g)].map((match) => ({
          x: Number(match[1]),
          y: Number(match[2]),
        }));
        const titleInHub = texts.some(
          (text) => Math.abs(text.x - hub.cx) < hub.r && Math.abs(text.y - hub.cy) < hub.r,
        );

        return {
          checks: [
            check('存在中心枢纽（r ≥ 60）', hub.r >= 60, `r=${hub.r.toFixed(0)}`),
            check('标题绘制在枢纽内', titleInHub),
            check('不含箭头（与 Cycle 区分）', !svg.includes('marker-end')),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'quality-architecture-structure',
      category: '质量断言',
      name: 'Architecture 分区 / 分组 / 条目层级齐全',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('quality-architecture.json', {
          type: 'Architecture',
          data: TYPE_FIXTURES.Architecture.data,
        });
        const args = ['render', '--from', fixturePath];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('quality-architecture-structure', formatLog('quality-architecture-structure', run, args));

        const arch = TYPE_FIXTURES.Architecture.data.archData;
        const zoneLabels = (arch?.zones ?? []).map((zone) => zone.label);
        const groupLabels = (arch?.zones ?? []).flatMap((zone) => zone.groups.map((group) => group.label));
        const bandLabels = (arch?.bands ?? []).map((band) => band.label);
        const itemLabels = [
          ...(arch?.zones ?? []).flatMap((zone) => zone.groups.flatMap((group) => group.items.map((item) => item.label))),
          ...(arch?.bands ?? []).flatMap((band) => band.items.map((item) => item.label)),
        ];

        const drawn = new Set(textLabels(run.stdout).map((item) => item.text));
        // 卡片标签可能折行，按卡片块拼起来再比对
        const cards = cardTexts(run.stdout);
        const missing = [
          ...zoneLabels,
          ...groupLabels,
          ...bandLabels,
          ...itemLabels,
        ].filter((label) => {
          if (!label) return false;
          if (drawn.has(label)) return false;
          const key = label.replace(/\s+/g, '');
          return !cards.some((card) => card.includes(key));
        });

        return {
          checks: [
            check('分区 / 分组 / 通栏 / 条目标题全部入画', missing.length === 0, missing.join('、') || '无缺失'),
            check('坐标无 NaN / undefined', !/NaN|undefined/.test(run.stdout)),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'quality-orgchart-depth',
      category: '质量断言',
      name: 'OrgChart 根在上、层级向下展开',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('quality-orgchart.json', {
          type: 'OrgChart',
          data: TYPE_FIXTURES.OrgChart.data,
        });
        const args = ['render', '--from', fixturePath];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('quality-orgchart-depth', formatLog('quality-orgchart-depth', run, args));

        const items = TYPE_FIXTURES.OrgChart.data.items;
        const texts = textLabels(run.stdout);
        const root = items.find((item) => !item.parentId);
        const rootY = root ? texts.find((text) => text.text === root.label)?.y : undefined;
        const childYs = items
          .filter((item) => item.parentId)
          .map((item) => texts.find((text) => text.text === item.label)?.y)
          .filter((y): y is number => y !== undefined);
        const arrows = [...run.stdout.matchAll(/marker-end/g)].length;

        return {
          checks: [
            check('条目标题全部入画', texts.filter((text) => items.some((item) => item.label === text.text)).length === items.length),
            check('连线数与父子关系数一致', arrows === items.length - (items.filter((item) => !item.parentId).length), `${arrows} 条`),
            check('根在所有子节点之上', rootY !== undefined && childYs.every((y) => y > rootY), `根 y=${rootY?.toFixed(0)}`),
            check('坐标无 NaN / undefined', !/NaN|undefined/.test(run.stdout)),
          ],
          logs: [log],
        };
      },
    },
    {
      id: 'quality-sunburst-arcs',
      category: '质量断言',
      name: 'Sunburst 每个条目一段扇形',
      async run(ctx) {
        const fixturePath = await ctx.writeFixture('quality-sunburst.json', {
          type: 'Sunburst',
          data: TYPE_FIXTURES.Sunburst.data,
        });
        const args = ['render', '--from', fixturePath];
        const run = await ctx.runCli(args);
        const log = await ctx.writeLog('quality-sunburst-arcs', formatLog('quality-sunburst-arcs', run, args));

        const sectors = [...run.stdout.matchAll(/<path d="M [-\d.]+ [-\d.]+ A [\d.]+ [\d.]+ 0 [01] 1 /g)].length;

        return {
          checks: [
            check('扇形数量与条目数一致', sectors === TYPE_FIXTURES.Sunburst.data.items.length, `${sectors} 段`),
            check('坐标无 NaN / undefined', !/NaN|undefined/.test(run.stdout)),
          ],
          logs: [log],
        };
      },
    },
  ];
}
