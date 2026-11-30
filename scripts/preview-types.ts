import { mkdir, writeFile } from 'node:fs/promises';
import { renderDiagram } from '../src/core/render.js';
import { rasterize } from '../src/core/export/output.js';
import type { DiagramType } from '../src/core/charts/registry.js';
import { CHART_FIXTURES } from '../tests/fixtures/charts.js';

/** 按类型名单出图：只渲染指定的类型，避免全量渲染。 */
const names = process.argv.slice(2);
const outputDir = '/tmp/preview-types';

await mkdir(outputDir, { recursive: true });

for (const name of names) {
  const type = name as DiagramType;
  const fixture = CHART_FIXTURES[type];
  if (!fixture) {
    console.log(`跳过 ${name}：没有样例数据`);
    continue;
  }
  const svg = renderDiagram(fixture, { type, seed: 7 });
  const png = await rasterize(svg);
  const path = `${outputDir}/${type}.png`;
  await writeFile(path, png);
  console.log(`${type} → ${path}`);
}
