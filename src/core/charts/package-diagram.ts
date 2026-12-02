import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, {
    rankdir: 'LR',
    defaultKind: undefined,
    dashed: () => true,
  });
}

export const packageDiagramDefinition: ChartDefinition<'PackageDiagram'> = {
  type: 'PackageDiagram',
  name: '包图',
  use: '包依赖、分层结构、模块边界',
  fields: 'graphData 节点 label 为包名、description 换行分隔内容；包间依赖一律虚线',
  dataShape: 'graph',
  render,
};
