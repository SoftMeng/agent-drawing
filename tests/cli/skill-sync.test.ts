import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const cliDir = join(root, 'src/cli');
const skill = readFileSync(join(root, 'skills/agent-drawing/SKILL.md'), 'utf8');

/** 递归收集 .ts 文件。 */
function tsFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return tsFiles(path);
    return entry.name.endsWith('.ts') ? [path] : [];
  });
}

const sources = tsFiles(cliDir).map((file) => ({ file, code: readFileSync(file, 'utf8') }));

/** CLI 注册的全部子命令。 */
function commands(): string[] {
  const found = new Set<string>();
  for (const { code } of sources) {
    for (const match of code.matchAll(/\.command\('([a-z-]+)'/g)) found.add(match[1]!);
  }
  return [...found].sort();
}

/** CLI 暴露的全部长选项。 */
function options(): string[] {
  const found = new Set<string>();
  for (const { code } of sources) {
    for (const match of code.matchAll(/\.option\(\s*'--([a-z-]+)/g)) found.add(match[1]!);
  }
  return [...found].sort();
}

describe('skill 与 CLI 同步', () => {
  it('skill 覆盖全部子命令', () => {
    const missing = commands().filter((command) => !skill.includes(`agent-draw ${command}`));
    expect(missing).toEqual([]);
  });

  it('skill 覆盖全部长选项', () => {
    const missing = options().filter((option) => !skill.includes(`--${option}`));
    expect(missing).toEqual([]);
  });

  it('skill 不硬编码图表类型清单', () => {
    // 类型目录由程序派生；skill 里再抄一份就会过期并误导
    const typeRows = skill.match(/^\| [^|]* \| `[A-Z][A-Za-z]+` \|$/gm) ?? [];
    expect(typeRows.length).toBeLessThan(8);
  });
});
