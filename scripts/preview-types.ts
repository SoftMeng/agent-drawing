import { mkdir, writeFile } from 'node:fs/promises';
import { renderDiagram } from '../src/core/render.js';
import { rasterize } from '../src/core/export/output.js';
import type { DiagramType } from '../src/core/charts/registry.js';
import { CHART_FIXTURES } from '../tests/fixtures/charts.js';
import { DENSITIES, type Density } from '../src/core/layout/vocabulary.js';

/**
 * 按类型名单出图：只渲染指定的类型，避免全量渲染。
 * 用法：npx tsx scripts/preview-types.ts [--density compact] <Type...>
 */
const args = process.argv.slice(2);
const densityIndex = args.indexOf('--density');
const density = (densityIndex >= 0 ? args.splice(densityIndex, 2)[1] : undefined) as Density | undefined;
const names = args;
const outputDir = '/tmp/preview-types';

if (density && !DENSITIES.includes(density)) {
  console.error(`密度档位无效：${density}（可选 ${DENSITIES.join(' / ')}）`);
  process.exit(2);
}

await mkdir(outputDir, { recursive: true });

for (const name of names) {
  const type = name as DiagramType;
  const fixture = CHART_FIXTURES[type];
  if (!fixture) {
    console.log(`跳过 ${name}：没有样例数据`);
    continue;
  }
  const svg = renderDiagram(fixture, { type, seed: 7, layout: density ? { density } : undefined });
  const png = await rasterize(svg);
  const path = `${outputDir}/${density ? `${type}-${density}` : type}.png`;
  await writeFile(path, png);
  console.log(`${type} → ${path}`);
}
