import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, {
    rankdir: 'LR',
    defaultKind: 'usecase',
    dashed: (edge) => /include|extend|包含|扩展/.test(edge.label ?? ''),
  });
}

export const useCaseDiagramDefinition: ChartDefinition<'UseCaseDiagram'> = {
  type: 'UseCaseDiagram',
  name: '用例图',
  use: '系统功能边界、参与者与用例、需求沟通',
  fields: 'graphData 节点用 «actor» 标参与者，其余为用例；边 label 写关系（包含/扩展走虚线）',
  dataShape: 'graph',
  render,
};
