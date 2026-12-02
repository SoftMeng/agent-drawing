import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, {
    rankdir: 'LR',
    defaultKind: undefined,
    dashed: (edge) => /依赖|虚/.test(edge.label ?? ''),
  });
}

export const componentDiagramDefinition: ChartDefinition<'ComponentDiagram'> = {
  type: 'ComponentDiagram',
  name: '组件图',
  use: '组件依赖、模块划分、服务组成',
  fields: 'graphData 节点 label 为组件名、description 换行分隔职责；边 label 写接口或依赖（依赖走虚线）',
  dataShape: 'graph',
  render,
};
