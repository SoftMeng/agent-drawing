import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import type { Check, CliOptions, CliResult, RunContext, Scenario, ScenarioOutcome } from './types.js';

export const check = (name: string, ok: boolean, detail?: string): Check => ({ name, ok, detail });

export function createContext(roundDir: string, cliEntry: string): RunContext {
  const artifactRoot = join(roundDir, '产物');
  const logRoot = join(roundDir, '日志');

  return {
    roundDir,
    cliEntry,
    async runCli(args, options = {}) {
      return runCli(cliEntry, args, options);
    },
    async writeArtifact(category, name, data) {
      const target = join(artifactRoot, category, name);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, data);
      return relative(roundDir, target);
    },
    async writeLog(id, content) {
      const target = join(logRoot, `${id}.log`);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, content, 'utf8');
      return relative(roundDir, target);
    },
    async writeFixture(name, data) {
      const target = join(artifactRoot, '输入数据', name);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
      return target;
    },
  };
}

function runCli(cliEntry: string, args: string[], options: CliOptions): Promise<CliResult> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [cliEntry, ...args], {
      env: { ...process.env, ...options.env },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += String(chunk)));
    child.stderr.on('data', (chunk) => (stderr += String(chunk)));
    child.on('close', (exitCode) => resolve({ exitCode: exitCode ?? -1, stdout, stderr }));
    child.on('error', (error) => resolve({ exitCode: -1, stdout, stderr: stderr + error.message }));

    if (options.stdin !== undefined) child.stdin.write(options.stdin);
    child.stdin.end();
  });
}

export function formatLog(title: string, result: CliResult, args: string[]): string {
  return [
    `$ node ${args.join(' ')}`,
    `exit: ${result.exitCode}`,
    '--- stdout ---',
    result.stdout.trimEnd(),
    '--- stderr ---',
    result.stderr.trimEnd(),
    '',
  ].join('\n');
}

/** 执行单个场景，捕获异常并归类，不让单个场景拖垮整轮。 */
export async function runScenario(scenario: Scenario, ctx: RunContext): Promise<ScenarioOutcome> {
  const started = Date.now();

  if (scenario.skipReason) {
    return {
      id: scenario.id,
      category: scenario.category,
      name: scenario.name,
      status: 'skip',
      durationMs: 0,
      checks: [],
      artifacts: [],
      logs: [],
      note: scenario.skipReason,
    };
  }

  try {
    const result = await scenario.run(ctx);
    const failed = result.checks.filter((item) => !item.ok);
    const attributed = failed.find((item) => item.kind)?.kind;
    return {
      id: scenario.id,
      category: scenario.category,
      name: scenario.name,
      status: failed.length > 0 ? 'fail' : 'pass',
      kind: failed.length > 0 ? (attributed ?? result.kind ?? 'product') : undefined,
      durationMs: Date.now() - started,
      checks: result.checks,
      artifacts: result.artifacts ?? [],
      logs: result.logs ?? [],
      note: result.note,
    };
  } catch (error) {
    return {
      id: scenario.id,
      category: scenario.category,
      name: scenario.name,
      status: 'fail',
      kind: 'product',
      durationMs: Date.now() - started,
      checks: [],
      artifacts: [],
      logs: [],
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/** 读取 PNG 的 IHDR 尺寸，同时校验魔数。 */
export function pngSize(buffer: Buffer): { width: number; height: number } | undefined {
  if (buffer.length < 24) return undefined;
  if (buffer.readUInt32BE(0) !== 0x89504e47) return undefined;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

/** SVG 结构性检查：结构完整、无非法数值、文本坐标在画布内。 */
export function inspectSvg(svg: string, width: number, height: number): Check[] {
  const checks: Check[] = [];
  checks.push(check('SVG 结构完整', svg.startsWith('<svg') && svg.trimEnd().endsWith('</svg>')));
  checks.push(check('无 undefined 数值', !svg.includes('undefined')));
  checks.push(check('无 NaN 数值', !/\bNaN\b/.test(svg)));

  const positions = [...svg.matchAll(/<text[^>]*\sx="(-?[\d.]+)"/g)].map((match) => Number(match[1]));
  const outOfBounds = positions.filter((x) => x < 0 || x > width);
  checks.push(
    check(
      '文本横坐标在画布内',
      outOfBounds.length === 0,
      outOfBounds.length > 0 ? `${outOfBounds.length} 个文本元素越界：${outOfBounds.slice(0, 5).join(', ')}` : undefined,
    ),
  );
  checks.push(check('含文本内容', /<text/.test(svg)));

  return checks;
}
