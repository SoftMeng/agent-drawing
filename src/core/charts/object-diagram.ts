import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, {
    rankdir: 'LR',
    defaultKind: undefined,
    dashed: (edge) => /依赖|虚/.test(edge.label ?? ''),
  });
}

export const objectDiagramDefinition: ChartDefinition<'ObjectDiagram'> = {
  type: 'ObjectDiagram',
  name: '对象图',
  use: '对象实例快照、运行时结构示例',
  fields: 'graphData 节点 label 为对象名、description 换行分隔属性值；边 label 写链接名',
  dataShape: 'graph',
  render,
};
