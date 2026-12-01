import type { Scenario } from '../types.js';
import { edgeScenarios, errorScenarios, renderScenarios, reproducibilityScenarios } from './render.js';
import { exportScenarios } from './export.js';
import { aiScenarios } from './ai.js';
import { cliScenarios, mcpScenarios } from './interfaces.js';
import { layoutScenarios } from './layout.js';
import { qualityScenarios } from './quality.js';

/** 场景顺序即报告中的展示顺序。 */
export function buildScenarios(): Scenario[] {
  return [
    ...renderScenarios(),
    ...exportScenarios(),
    ...layoutScenarios(),
    ...aiScenarios(),
    ...cliScenarios(),
    ...mcpScenarios(),
    ...edgeScenarios(),
    ...errorScenarios(),
    ...qualityScenarios(),
    ...reproducibilityScenarios(),
  ];
}
