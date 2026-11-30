import type { EngineLayout, EngineRequest, LayoutEngine } from './types.js';
import { graphvizEngine } from './graphviz.js';
import { fail } from '../../errors.js';

export { layoutGrid } from './grid.js';
export { layoutTree } from './tree.js';
export { layoutTreemap } from './treemap.js';
export { layoutSunburst } from './sunburst.js';

/** 图结构引擎：节点 + 边 + 分组。矩阵与树布局各有自己的请求契约，见各自的导出函数。 */
export const GRAPH_ENGINE_NAMES = ['graphviz'] as const;

export type GraphEngineName = (typeof GRAPH_ENGINE_NAMES)[number];

const ENGINES: Record<GraphEngineName, LayoutEngine> = { graphviz: graphvizEngine() };

/** 用指定引擎布局。引擎只出几何，绘制仍归 primitives。 */
export function layoutWithEngine(
  request: EngineRequest,
  name: GraphEngineName = 'graphviz',
): EngineLayout {
  const engine = ENGINES[name];
  if (!engine) fail('UNKNOWN_LAYOUT_ENGINE', `未知布局引擎：${name}`);
  return engine.layout(request);
}
