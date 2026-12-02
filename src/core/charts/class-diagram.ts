import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, {
    rankdir: 'LR',
    defaultKind: undefined,
    dashed: (edge) => /依赖|虚/.test(edge.label ?? ''),
  });
}

export const classDiagramDefinition: ChartDefinition<'ClassDiagram'> = {
  type: 'ClassDiagram',
  name: '类图',
  use: '领域建模、类结构设计、接口契约',
  fields: 'graphData 节点 label 为类名、description 换行分隔属性与方法；边 label 写关系名（依赖走虚线）',
  dataShape: 'graph',
  render,
};
