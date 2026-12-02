import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, {
    rankdir: 'LR',
    defaultKind: 'usecase',
    dashed: undefined,
  });
}

export const dataFlowDiagramDefinition: ChartDefinition<'DataFlowDiagram'> = {
  type: 'DataFlowDiagram',
  name: '数据流图',
  use: '系统数据流向、加工与存储、外部交互',
  fields: 'graphData 节点 label 为加工名，«external» 标外部实体、«store» 标数据存储；边 label 写数据流',
  dataShape: 'graph',
  render,
};
