import { createHash } from 'node:crypto';
import { renderDiagram } from '../src/core/render.js';
import { rasterize } from '../src/core/export/output.js';
import type { DiagramData } from '../src/core/types.js';
import type { DiagramType } from '../src/core/charts/registry.js';
import { TYPE_FIXTURES, EDGE_CASES, THEMES } from './e2e/fixtures.js';

const BASELINE_FILE = 'tests/fixtures/png-baseline.json';

export const SEEDS = [0, 7];

export interface BaselineCase {
  id: string;
  type: DiagramType;
  data: DiagramData;
}

export function baselineCases(): BaselineCase[] {
  return [
    ...Object.entries(TYPE_FIXTURES).map(([type, fixture]) => ({
      id: `type-${type}`,
      type: type as DiagramType,
      data: fixture.data,
    })),
    ...EDGE_CASES.map((edge) => ({ id: edge.id, type: edge.expectedType, data: edge.data })),
  ];
}

/** 单个用例的 PNG 指纹：整轮刷新与按类型增量刷新共用此算法。 */
export async function fingerprintCase(
  testCase: BaselineCase,
  theme: string,
  seed: number,
): Promise<string> {
  const svg = renderDiagram(testCase.data, { type: testCase.type, seed, themeId: theme });
  const png = await rasterize(svg);
  return createHash('sha256').update(png).digest('hex').slice(0, 16);
}

/** 整轮指纹：各图表类型 × 主题 × seed。 */
export async function fingerprintAll(cases: BaselineCase[]): Promise<Record<string, string>> {
  const hashes: Record<string, string> = {};
  for (const testCase of cases) {
    for (const theme of THEMES) {
      for (const seed of SEEDS) {
        hashes[`${testCase.id}-${theme}-${seed}`] = await fingerprintCase(testCase, theme, seed);
      }
    }
  }
  return hashes;
}

/** 按类型增量刷新：只重算指定类型的指纹，其余保持原值。 */
export async function fingerprintTypes(types: string[]): Promise<Record<string, string>> {
  const hashes: Record<string, string> = {};
  const cases = baselineCases().filter((testCase) => types.includes(testCase.type));
  for (const testCase of cases) {
    for (const theme of THEMES) {
      for (const seed of SEEDS) {
        hashes[`${testCase.id}-${theme}-${seed}`] = await fingerprintCase(testCase, theme, seed);
      }
    }
  }
  return hashes;
}

export { BASELINE_FILE, THEMES };
