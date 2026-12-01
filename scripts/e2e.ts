#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createContext, runScenario } from './e2e/runner.js';
import { buildScenarios } from './e2e/scenarios/index.js';
import { resolveAiEnv } from './e2e/scenarios/ai.js';
import { buildMontage } from './e2e/montage.js';
import { compareRounds, updateRoundIndex, writeRoundJson, writeRoundReadme } from './e2e/report.js';
import { providerStatus } from '../src/core/ai/registry.js';
import type { RoundReport, ScenarioOutcome } from './e2e/types.js';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

interface Options {
  round: string;
  baseDir: string;
  compare?: string;
  skipAi: boolean;
  /** 只跑这些场景 id（逗号分隔）；空 = 全跑 */
  only: string[];
}

function parseArgs(argv: string[]): Options {
  const options: Options = {
    round: '',
    baseDir: join(projectRoot, 'docs', 'e2e测试产物'),
    skipAi: false,
    only: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--round') options.round = argv[++i] ?? options.round;
    else if (arg === '--compare') options.compare = argv[++i];
    else if (arg === '--out') options.baseDir = resolve(argv[++i] ?? options.baseDir);
    else if (arg === '--skip-ai') options.skipAi = true;
    else if (arg === '--only') options.only = (argv[++i] ?? '').split(',').filter(Boolean);
  }

  // 轮次名必须显式给：跑错一轮会把已有归档覆盖掉
  if (!options.round) {
    throw new Error('必须用 --round 指定轮次名，例如 --round "第10轮测试"');
  }
  return options;
}

async function prepareRoundDir(roundDir: string): Promise<void> {
  if (existsSync(roundDir)) {
    const entries = await readdir(roundDir);
    const isGenerated =
      entries.includes('报告.json') || entries.includes('README.md') || entries.length === 0;
    if (!isGenerated) {
      throw new Error(`目录已存在且不是测试产物目录，拒绝覆盖：${roundDir}`);
    }
    await rm(roundDir, { recursive: true, force: true });
  }
  await mkdir(roundDir, { recursive: true });
}

function summarize(outcomes: ScenarioOutcome[]): RoundReport['summary'] {
  const byCategory: RoundReport['summary']['byCategory'] = {};
  for (const outcome of outcomes) {
    const stat = (byCategory[outcome.category] ??= { total: 0, passed: 0, failed: 0, skipped: 0 });
    stat.total += 1;
    if (outcome.status === 'pass') stat.passed += 1;
    else if (outcome.status === 'fail') stat.failed += 1;
    else stat.skipped += 1;
  }
  return {
    total: outcomes.length,
    passed: outcomes.filter((item) => item.status === 'pass').length,
    failed: outcomes.filter((item) => item.status === 'fail').length,
    skipped: outcomes.filter((item) => item.status === 'skip').length,
    byCategory,
  };
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const cliEntry = join(projectRoot, 'dist', 'cli', 'main.js');

  // 先构建：E2E 测的是当前源码，不是上一轮的 dist
  execFileSync('npm', ['run', 'build'], { cwd: projectRoot, stdio: 'inherit' });

  if (!existsSync(cliEntry)) {
    throw new Error(`未找到已构建的 CLI：${cliEntry}\n请先执行 npm run build`);
  }

  const roundDir = join(options.baseDir, options.round);
  await prepareRoundDir(roundDir);

  const scenarios = buildScenarios().filter((scenario) => {
    if (options.only.length > 0 && !options.only.includes(scenario.id)) return false;
    if (!options.skipAi) return true;
    return scenario.category !== 'AI 抽取';
  });

  const ctx = createContext(roundDir, cliEntry);
  const outcomes: ScenarioOutcome[] = [];
  const startedAt = new Date();

  for (const scenario of scenarios) {
    const outcome = await runScenario(scenario, ctx);
    outcomes.push(outcome);
    const icon = outcome.status === 'pass' ? '✓' : outcome.status === 'fail' ? '✗' : '–';
    process.stdout.write(`  ${icon} [${outcome.category}] ${outcome.name} (${outcome.durationMs}ms)\n`);
    if (outcome.status === 'fail') {
      const failed = outcome.checks.filter((item) => !item.ok).map((item) => item.name);
      process.stdout.write(`      ${failed.join('、') || outcome.error || ''}\n`);
    }
  }

  const finishedAt = new Date();
  const report: RoundReport = {
    round: options.round,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    durationMs: finishedAt.getTime() - startedAt.getTime(),
    cliEntry: 'dist/cli/main.js',
    summary: summarize(outcomes),
    scenarios: outcomes,
  };

  // 每个分类一张速览拼图：评审者可按类浏览，不必逐张打开
  const montages: { category: string; path: string }[] = [];
  const byCategory = new Map<string, ScenarioOutcome[]>();
  for (const outcome of outcomes) {
    const list = byCategory.get(outcome.category) ?? [];
    list.push(outcome);
    byCategory.set(outcome.category, list);
  }
  for (const [category, items] of byCategory) {
    const withImage = items
      .map((item) => {
        const image = item.artifacts.find((path) => path.endsWith('.png'));
        return image ? { label: item.name, path: join(roundDir, image) } : undefined;
      })
      .filter((item): item is { label: string; path: string } => item !== undefined);
    if (withImage.length === 0) continue;
    // 文件名去掉空格：Markdown 链接带空格会断
    const slug = category.replace(/\s+/g, '');
    const file = join(roundDir, '产物', `分类-${slug}.png`);
    if (await buildMontage(withImage, file)) {
      montages.push({ category, path: `产物/分类-${slug}.png` });
    }
  }

  let comparison;
  if (options.compare) {
    // 对比始终基于归档目录，避免 --out 改变基准轮次的位置
    const archiveDir = join(projectRoot, 'docs', 'e2e测试产物');
    const baseJson = await readFile(join(archiveDir, options.compare, '报告.json'), 'utf8');
    comparison = compareRounds(JSON.parse(baseJson) as RoundReport, report);
  }

  await writeRoundJson(roundDir, report);
  await writeRoundReadme(roundDir, report, {
    montages,
    comparison,
    environment: {
      node: process.version,
      platform: `${process.platform} ${process.arch}`,
      cli: 'dist/cli/main.js',
      aiEndpoint: resolveAiEnv()?.label ?? '未配置',
      providers: providerStatus().map((item) => ({ id: item.id, configured: item.configured })),
    },
  });
  await updateRoundIndex(options.baseDir, report);

  const { total, passed, failed, skipped } = report.summary;
  process.stdout.write(`\n${options.round}：共 ${total} 场景，通过 ${passed}，失败 ${failed}，跳过 ${skipped}`);
  process.stdout.write(`\n报告：${join(roundDir, 'README.md')}\n`);
  process.exitCode = failed > 0 ? 1 : 0;
}

await main().catch((error) => {
  process.stderr.write(`✗ ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
