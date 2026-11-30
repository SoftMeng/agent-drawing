import { existsSync } from 'node:fs';
import type { Command } from 'commander';
import { providerStatus } from '../../core/ai/registry.js';
import { FONT_PAIRS } from '../../core/theme/fonts.js';
import { reportError } from '../report.js';
import { padEnd } from '../format.js';

interface Check {
  name: string;
  ok: boolean;
  detail: string;
}

export function registerDoctor(program: Command): void {
  program
    .command('doctor')
    .description('检查运行环境是否就绪')
    .option('--json', '以 JSON 输出')
    .action(async (options: { json?: boolean }) => {
      const checks = await collectChecks();
      const failed = checks.filter((check) => !check.ok);

      if (options.json) {
        process.stdout.write(
          `${JSON.stringify({ ok: failed.length === 0, checks }, null, 2)}\n`,
        );
      } else {
        const lines = checks.map((check) => `  ${check.ok ? '✓' : '✗'} ${padEnd(check.name, 16)} ${check.detail}`);
        process.stdout.write(`环境自检：\n${lines.join('\n')}\n`);
      }

      if (failed.length > 0) process.exitCode = 1;
    });
}

async function collectChecks(): Promise<Check[]> {
  const checks: Check[] = [];

  const nodeMajor = Number.parseInt(process.versions.node.split('.')[0] ?? '0', 10);
  checks.push({
    name: 'Node',
    ok: nodeMajor >= 20,
    detail: `${process.version}${nodeMajor >= 20 ? '' : '（需要 >= 20）'}`,
  });

  const providers = providerStatus();
  const ready = providers.filter((provider) => provider.configured);
  checks.push({
    name: 'AI Provider',
    ok: ready.length > 0,
    detail:
      ready.length > 0
        ? ready.map((provider) => `${provider.id} (${provider.defaultModel})`).join(', ')
        : `未配置，缺少 ${providers.flatMap((p) => p.missingEnv).join(', ')}`,
  });

  let rasterizer = '未安装 @resvg/resvg-js，PNG 不可用';
  let rasterOk = false;
  try {
    await import('@resvg/resvg-js');
    rasterOk = true;
    rasterizer = '@resvg/resvg-js 可用';
  } catch {
    rasterOk = false;
  }
  checks.push({ name: 'PNG 光栅化', ok: rasterOk, detail: rasterizer });

  const fontDirs = ['/System/Library/Fonts', '/Library/Fonts', '/usr/share/fonts'];
  const found = fontDirs.filter((dir) => existsSync(dir));
  checks.push({
    name: '系统字体',
    ok: found.length > 0,
    detail: found.length > 0 ? `${found.length} 个字体目录，${FONT_PAIRS.length} 套字体栈` : '未找到系统字体目录',
  });

  return checks;
}

export { reportError };
