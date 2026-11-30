import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { RoundReport, ScenarioOutcome } from './types.js';

const STATUS_ICON: Record<ScenarioOutcome['status'], string> = {
  pass: '✅',
  fail: '❌',
  skip: '⏭️',
};

const KIND_LABEL: Record<string, string> = {
  product: '产品缺陷',
  model: '模型能力',
  environment: '环境问题',
};

export interface Comparison {
  baseRound: string;
  fixed: string[];
  regressed: string[];
  stillFailing: string[];
  added: string[];
  /** 基准轮次有、本轮未执行的场景 */
  missing: string[];
}

export function compareRounds(base: RoundReport, current: RoundReport): Comparison {
  const baseMap = new Map(base.scenarios.map((item) => [item.id, item]));
  const currentMap = new Map(current.scenarios.map((item) => [item.id, item]));

  const fixed: string[] = [];
  const regressed: string[] = [];
  const stillFailing: string[] = [];

  for (const [id, outcome] of currentMap) {
    const previous = baseMap.get(id);
    if (!previous) continue;
    if (previous.status === 'fail' && outcome.status === 'pass') fixed.push(id);
    if (previous.status === 'pass' && outcome.status === 'fail') regressed.push(id);
    if (outcome.status === 'fail') stillFailing.push(id);
  }

  const added = [...currentMap.keys()].filter((id) => !baseMap.has(id));
  const missing = [...baseMap.keys()].filter((id) => !currentMap.has(id));
  return { baseRound: base.round, fixed, regressed, stillFailing, added, missing };
}

export async function writeRoundJson(roundDir: string, report: RoundReport): Promise<void> {
  await writeFile(join(roundDir, '报告.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
}

export async function writeRoundReadme(
  roundDir: string,
  report: RoundReport,
  options: {
    montages?: { category: string; path: string }[];
    comparison?: Comparison;
    environment?: Record<string, unknown>;
  },
): Promise<void> {
  const { summary } = report;
  const failures = report.scenarios.filter((item) => item.status === 'fail');
  const skipped = report.scenarios.filter((item) => item.status === 'skip');

  const verdict =
    summary.failed === 0
      ? `**全部通过**，${summary.total} 个场景无一失败`
      : `**${summary.failed} 个场景未通过**，需查看下方问题清单`;

  const blocks: string[] = [];

  blocks.push(`# ${report.round} E2E 测试报告`);
  blocks.push(
    `> ${verdict} · 共 ${summary.total} 场景（通过 ${summary.passed}，失败 ${summary.failed}，跳过 ${summary.skipped}） · 用时 ${(report.durationMs / 1000).toFixed(1)}s · ${report.startedAt}`,
  );

  blocks.push(
    [
      '## 产物导航',
      '```',
      `${report.round}/`,
      '├── README.md              本报告：结论、统计、场景总表',
      '├── 报告.json              机器可读结果（脚本消费）',
      '├── 产物/',
      '│   ├── 分类-<类别>.png    每个分类的速览拼图（先看这里）',
      '│   └── <类别>/            该分类的场景产物：图片 / SVG / 输入数据',
      '└── 日志/                  每个场景的原始命令输出（stdout / stderr / 退出码）',
      '```',
    ].join('\n'),
  );

  if (options.montages && options.montages.length > 0) {
    blocks.push('## 分类速览');
    for (const item of options.montages) {
      blocks.push(`### ${item.category}`);
      blocks.push(`![${item.category}速览](${item.path})`);
    }
  }

  const categoryRows = Object.entries(summary.byCategory).map(
    ([category, stat]) =>
      `| ${category} | ${stat.total} | ${stat.passed} | ${stat.failed} | ${stat.skipped} |`,
  );
  blocks.push(
    ['## 分类统计', '| 分类 | 场景 | 通过 | 失败 | 跳过 |', '| --- | ---: | ---: | ---: | ---: |', ...categoryRows].join('\n'),
  );

  const scenarioRows = report.scenarios.map((outcome) => {
    const failedChecks = outcome.checks.filter((item) => !item.ok).map((item) => item.name);
    const detail = outcome.error ?? failedChecks.join('、');
    const evidence = [
      ...outcome.artifacts.filter((path) => path.endsWith('.png')).map((path) => `[图](${path})`),
      ...outcome.logs.map((path) => `[日志](${path})`),
    ].join(' ');
    const suffix = outcome.note ? `<br><sub>${outcome.note}</sub>` : '';
    return `| ${outcome.category} | ${outcome.name} | ${STATUS_ICON[outcome.status]} ${outcome.status} | ${outcome.durationMs}ms | ${detail || '—'}${suffix} | ${evidence || '—'} |`;
  });
  blocks.push(
    [
      '## 场景总表',
      '| 分类 | 场景 | 结果 | 耗时 | 失败项 | 证据 |',
      '| --- | --- | :-: | ---: | --- | --- |',
      ...scenarioRows,
    ].join('\n'),
  );

  blocks.push('## 问题清单');
  if (failures.length === 0) {
    blocks.push('本轮无失败场景。');
  } else {
    blocks.push(
      failures
        .map((outcome, index) => {
          const failedChecks = outcome.checks.filter((item) => !item.ok);
          const lines = [`### ${index + 1}. ${outcome.name}`];
          lines.push(`- **归因**：${KIND_LABEL[outcome.kind ?? 'product'] ?? '产品缺陷'}`);
          if (outcome.error) lines.push(`- **异常**：${outcome.error}`);
          for (const item of failedChecks) {
            lines.push(`- **失败项**：${item.name}${item.detail ? ` — ${item.detail}` : ''}`);
          }
          const evidence = [
            ...outcome.artifacts.map((path) => `[${path.split('/').pop()}](${path})`),
            ...outcome.logs.map((path) => `[${path.split('/').pop()}](${path})`),
          ];
          if (evidence.length > 0) lines.push(`- **证据**：${evidence.join(' · ')}`);
          return lines.join('\n');
        })
        .join('\n\n'),
    );
  }

  if (skipped.length > 0) {
    blocks.push(
      ['## 跳过说明', ...skipped.map((outcome) => `- **${outcome.name}**：${outcome.note ?? '未说明'}`)].join('\n'),
    );
  }

  if (options.comparison) {
    const comparison = options.comparison;
    const lines = [
      `## 与「${comparison.baseRound}」对比`,
      `修复 ${comparison.fixed.length} · 回归 ${comparison.regressed.length} · 新增 ${comparison.added.length} · 仍失败 ${comparison.stillFailing.length} · 未执行 ${comparison.missing.length}`,
    ];
    if (comparison.fixed.length > 0) lines.push(`- ✅ 已修复：${comparison.fixed.join('、')}`);
    if (comparison.regressed.length > 0) lines.push(`- ❌ 回归：${comparison.regressed.join('、')}`);
    if (comparison.added.length > 0) lines.push(`- ➕ 新增场景：${comparison.added.join('、')}`);
    if (comparison.missing.length > 0) lines.push(`- ⏭️ 本轮未执行：${comparison.missing.join('、')}`);
    blocks.push(lines.join('\n'));
  }

  if (options.environment) {
    blocks.push(['## 环境', '```json', JSON.stringify(options.environment, null, 2), '```'].join('\n'));
  }

  blocks.push(
    ['## 复现本轮', '```bash', 'npm run build', `npx tsx scripts/e2e.ts --round "${report.round}"`, '```'].join('\n'),
  );

  await writeFile(join(roundDir, 'README.md'), `${blocks.join('\n\n')}\n`, 'utf8');
}

/** 维护轮次索引：扫描已归档轮次，列出每轮结论。 */
export async function updateRoundIndex(baseDir: string, current: RoundReport): Promise<void> {
  const entries = await readdir(baseDir, { withFileTypes: true });
  const rounds: RoundReport[] = [current];

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name === current.round) continue;
    const json = await readFile(join(baseDir, entry.name, '报告.json'), 'utf8').catch(() => undefined);
    if (!json) continue;
    try {
      rounds.push(JSON.parse(json) as RoundReport);
    } catch {
      continue;
    }
  }

  rounds.sort((a, b) => a.startedAt.localeCompare(b.startedAt));

  const roundRows = rounds.map((round) => {
    const icon = round.summary.failed === 0 ? '✅' : '❌';
    return `| ${icon} ${round.round} | ${round.startedAt.replace('T', ' ').slice(0, 16)} | ${round.summary.total} | ${round.summary.passed} | ${round.summary.failed} | ${round.summary.skipped} | [查看](${round.round}/README.md) |`;
  });

  const blocks = [
    '# agent-drawing E2E 测试产物',
    '按轮次归档。每轮一个目录：内含该轮报告（README.md）、机器可读结果（报告.json）、图像与数据产物（产物/）、原始命令日志（日志/）。',
    [
      '## 轮次索引',
      '| 轮次 | 时间 | 场景 | 通过 | 失败 | 跳过 | 报告 |',
      '| --- | --- | ---: | ---: | ---: | ---: | --- |',
      ...roundRows,
    ].join('\n'),
    [
      '## 跑一轮新的',
      '```bash',
      'npm run build',
      'npx tsx scripts/e2e.ts --round "第2轮" --compare "第1轮"',
      '```',
      '',
      '--compare 指向已归档轮次时，报告会额外给出「已修复 / 回归 / 新增 / 仍失败 / 未执行」五类差异。',
      '',
      '--skip-ai 跳过真实模型调用，只跑确定性场景。',
    ].join('\n'),
  ];

  await writeFile(join(baseDir, 'README.md'), `${blocks.join('\n\n')}\n`, 'utf8');
}
