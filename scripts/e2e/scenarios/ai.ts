import { join } from 'node:path';
import type { Scenario } from '../types.js';
import { check, formatLog } from '../runner.js';
import { AI_CASES } from '../fixtures.js';
import { readPng } from './shared.js';

export interface AiEnv {
  env: Record<string, string>;
  label: string;
}

interface AiPayload {
  ok?: boolean;
  type?: string;
  title?: string;
  data?: {
    items?: unknown[];
    tableData?: unknown;
    graphData?: { nodes?: unknown[] };
    archData?: { zones?: { groups?: { items?: unknown[] }[] }[] };
  };
}

/** 优先使用标准环境变量；回退到本机的通用代理配置，便于开箱即测。 */
export function resolveAiEnv(): AiEnv | undefined {
  const apiKey = process.env.ANTHROPIC_API_KEY ?? process.env.MY_ANTHROPIC_API_KEY;
  if (!apiKey) return undefined;

  const rawBase = process.env.ANTHROPIC_BASE_URL ?? process.env.MY_ANTHROPIC_PROXY_URL;
  const baseUrl = rawBase ? (rawBase.endsWith('/v1') ? rawBase : `${rawBase}/v1`) : undefined;

  return {
    label: baseUrl ?? 'api.anthropic.com',
    env: {
      ANTHROPIC_API_KEY: apiKey,
      ...(baseUrl ? { ANTHROPIC_BASE_URL: baseUrl } : {}),
      // 钉住 provider：默认解析顺序变了也不影响本轮要测的路径
      AGENT_DRAW_PROVIDER: 'anthropic',
    },
  };
}

export function aiScenarios(): Scenario[] {
  const aiEnv = resolveAiEnv();

  return AI_CASES.map((aiCase) => ({
    id: aiCase.id,
    category: 'AI 抽取',
    name: aiCase.name,
    skipReason: aiEnv ? undefined : '未配置 ANTHROPIC_API_KEY，跳过真实模型调用',
    async run(ctx) {
      const target = join(ctx.roundDir, '产物', 'AI抽取', `${aiCase.id}.png`);
      const args = ['render', aiCase.prompt, '-o', target, '--json'];
      const run = await ctx.runCli(args, { env: aiEnv?.env });
      const log = await ctx.writeLog(aiCase.id, formatLog(aiCase.id, run, args));

      const checks = [];
      checks.push(check('退出码为 0', run.exitCode === 0, run.exitCode === 0 ? undefined : run.stderr.trim().slice(0, 200)));

      let payload: AiPayload | undefined;
      try {
        const parsed = JSON.parse(run.stdout) as AiPayload;
        checks.push(check('JSON 报告可解析', true));
        checks.push(check('JSON 报告 ok=true', parsed.ok === true));
        checks.push(check('抽取结果含标题', Boolean(parsed.title && parsed.title.trim()), parsed.title));
        const extracted = parsed.data;
        const archItems =
          extracted?.archData?.zones?.reduce(
            (sum, zone) => sum + (zone.groups ?? []).reduce((n, group) => n + (group.items?.length ?? 0), 0),
            0,
          ) ?? 0;
        const contentCount =
          (extracted?.items?.length ?? 0) +
          (extracted?.tableData ? 1 : 0) +
          (extracted?.graphData?.nodes?.length ?? 0) +
          archItems;
        checks.push(check('抽取结果含内容', contentCount > 0, `${contentCount} 项`));
        checks.push({
          name: `类型选为 ${aiCase.expectedType}`,
          ok: parsed.type === aiCase.expectedType,
          detail: parsed.type === aiCase.expectedType ? undefined : `实际为 ${parsed.type}`,
          kind: 'model' as const,
        });
        payload = parsed;
      } catch {
        checks.push(check('JSON 报告可解析', false, run.stdout.slice(0, 200)));
      }

      const png = await readPng(target);
      checks.push(check('PNG 产出存在', png !== undefined));

      const artifacts = [];
      if (png) artifacts.push(await ctx.writeArtifact('AI抽取', `${aiCase.id}.png`, png));
      if (payload) artifacts.push(await ctx.writeArtifact('AI抽取', `${aiCase.id}.抽取数据.json`, JSON.stringify(payload, null, 2)));

      return {
        checks,
        artifacts,
        logs: [log],
        note: aiEnv ? `调用端点 ${aiEnv.label}` : undefined,
      };
    },
  }));
}
