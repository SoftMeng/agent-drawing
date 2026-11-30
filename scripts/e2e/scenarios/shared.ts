import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { DiagramType } from '../../../src/core/charts/registry.js';
import type { Check, RunContext } from '../types.js';
import { check, formatLog, inspectSvg, pngSize } from '../runner.js';
import type { Fixture } from '../fixtures.js';

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export interface RenderOutcome {
  checks: Check[];
  artifacts: string[];
  logs: string[];
  pngPath: string;
  svg: string;
  json?: unknown;
}

/** 渲染一个 fixture 并做结构级校验，产物与日志同步落盘。 */
export async function renderFixture(
  ctx: RunContext,
  options: {
    id: string;
    category: string;
    type: DiagramType;
    fixture: Fixture;
    extraArgs?: string[];
  },
): Promise<RenderOutcome> {
  const { id, category, type, fixture, extraArgs = [] } = options;
  const fixturePath = await ctx.writeFixture(fixture.file, { type, data: fixture.data });
  const pngPath = join(ctx.roundDir, '产物', category, `${options.id}.png`);
  const args = ['render', '--from', fixturePath, '-o', pngPath, '--json', ...extraArgs];

  const run = await ctx.runCli(args);
  const log = await ctx.writeLog(id, formatLog(options.id, run, args));

  const checks: Check[] = [];
  checks.push(check('退出码为 0', run.exitCode === 0, run.exitCode === 0 ? undefined : run.stderr.trim()));

  let json: unknown;
  try {
    json = JSON.parse(run.stdout);
    checks.push(check('JSON 报告可解析', true));
    const report = json as { ok?: boolean; type?: string };
    checks.push(check('JSON 报告 ok=true', report.ok === true));
    checks.push(check(`图表类型为 ${type}`, report.type === type, `实际 ${report.type}`));
  } catch {
    checks.push(check('JSON 报告可解析', false, run.stdout.slice(0, 200)));
  }

  const png = await readFile(pngPath).catch(() => undefined);
  checks.push(check('PNG 产出存在', png !== undefined));
  if (png) {
    const size = pngSize(png);
    checks.push(check('PNG 文件头合法', size !== undefined));
    checks.push(
      check(
        `PNG 尺寸为 ${CANVAS_WIDTH}×${CANVAS_HEIGHT}`,
        size?.width === CANVAS_WIDTH && size?.height === CANVAS_HEIGHT,
        size ? `${size.width}×${size.height}` : undefined,
      ),
    );
  }

  const svgRun = await ctx.runCli(['render', '--from', fixturePath, ...extraArgs]);
  const svg = svgRun.stdout;
  checks.push(...inspectSvg(svg, CANVAS_WIDTH, CANVAS_HEIGHT));

  const artifacts = [await ctx.writeArtifact(category, `${id}.png`, png ?? '')];
  artifacts.push(await ctx.writeArtifact(category, `${id}.svg`, svg));

  return { checks, artifacts, logs: [log], pngPath, svg, json };
}

/** 读取已落盘的 PNG 字节，用于比较。 */
export async function readPng(path: string): Promise<Buffer | undefined> {
  return readFile(path).catch(() => undefined);
}
