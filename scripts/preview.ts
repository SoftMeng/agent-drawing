import { mkdir, writeFile } from 'node:fs/promises';
import { renderDiagram } from '../src/core/render.js';
import { rasterize } from '../src/core/export/output.js';
import { DIAGRAM_TYPES } from '../src/core/charts/registry.js';
import { CHART_FIXTURES } from '../tests/fixtures/charts.js';

const themeId = process.argv[2];
const outputDir = process.argv[3] ?? '/tmp';

await mkdir(outputDir, { recursive: true });

for (const type of DIAGRAM_TYPES) {
  const svg = renderDiagram(CHART_FIXTURES[type], { type, seed: 7, themeId });
  const png = await rasterize(svg);
  const path = `${outputDir}/agent-draw-${type}.png`;
  await writeFile(path, png);
  console.log(`${type.padEnd(10)} → ${path}  (${png.length} bytes)`);
}
