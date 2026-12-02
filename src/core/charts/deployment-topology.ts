import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

/** 部署拓扑：服务与其依赖（复用 UML 图管线的中性盒语言）。 */
function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, { rankdir: 'LR' });
}

export const deploymentTopologyDefinition: ChartDefinition<'DeploymentTopology'> = {
  type: 'DeploymentTopology',
  name: '部署拓扑图',
  use: '系统依赖拓扑、部署结构、服务关系',
  fields: 'graphData 节点 label 为服务名、description 换行分隔职责；边 label 写协议或调用',
  dataShape: 'graph',
  render,
};
