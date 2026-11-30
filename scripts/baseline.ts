import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { renderDiagram } from '../src/core/render.js';
import { rasterize } from '../src/core/export/output.js';
import type { DiagramData } from '../src/core/types.js';
import type { DiagramType } from '../src/core/charts/registry.js';
import { TYPE_FIXTURES, EDGE_CASES, THEMES } from './e2e/fixtures.js';

const BASELINE_FILE = 'tests/fixtures/png-baseline.json';
const SEEDS = [0, 7];

const CASES: { id: string; type: DiagramType; data: DiagramData }[] = [
  ...Object.entries(TYPE_FIXTURES).map(([type, fixture]) => ({
    id: `type-${type}`,
    type: type as DiagramType,
    data: fixture.data,
  })),
  ...EDGE_CASES.map((edge) => ({ id: edge.id, type: edge.expectedType, data: edge.data })),
];

/**
 * 像素基线：各图表类型 × 主题 × seed 的 PNG 指纹。
 * 渲染依赖系统字体，基线按机器校验 —— 用于重构前后的回归比对，不作为跨环境断言。
 */
async function fingerprint(): Promise<Record<string, string>> {
  const hashes: Record<string, string> = {};
  for (const testCase of CASES) {
    for (const theme of THEMES) {
      for (const seed of SEEDS) {
        const svg = renderDiagram(testCase.data, { type: testCase.type, seed, themeId: theme });
        const png = await rasterize(svg);
        hashes[`${testCase.id}-${theme}-${seed}`] = createHash('sha256').update(png).digest('hex').slice(0, 16);
      }
    }
  }
  return hashes;
}

const [mode, target = BASELINE_FILE] = process.argv.slice(2);

if (mode === '--write') {
  await writeFile(target, `${JSON.stringify(await fingerprint(), null, 2)}\n`);
  console.log(`基线已写入 ${target}`);
} else if (mode === '--check') {
  const expected = JSON.parse(await readFile(target, 'utf8')) as Record<string, string>;
  const actual = await fingerprint();
  const changed = Object.keys(expected).filter((key) => expected[key] !== actual[key]);
  const added = Object.keys(actual).filter((key) => !(key in expected));
  for (const key of changed) console.log(`差异 ${key}: 基线 ${expected[key]} → 当前 ${actual[key] ?? '缺失'}`);
  for (const key of added) console.log(`新增 ${key}: ${actual[key]}`);
  console.log(changed.length === 0 ? `像素基线一致（${Object.keys(actual).length} 项）` : `像素基线不一致：${changed.length} 项`);
  process.exitCode = changed.length === 0 ? 0 : 1;
} else {
  console.log('用法：tsx scripts/baseline.ts --write [file] | --check [file]');
  process.exitCode = 2;
}
