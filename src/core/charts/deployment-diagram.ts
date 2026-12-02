import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, {
    rankdir: 'LR',
    defaultKind: undefined,
    dashed: undefined,
  });
}

export const deploymentDiagramDefinition: ChartDefinition<'DeploymentDiagram'> = {
  type: 'DeploymentDiagram',
  name: '部署图',
  use: '部署拓扑、环境分布、节点通信',
  fields: 'graphData 节点 label 为节点名、description 换行分隔部署物；边 label 写协议',
  dataShape: 'graph',
  render,
};
