import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, {
    rankdir: 'LR',
    defaultKind: 'activity',
    dashed: undefined,
  });
}

export const activityDiagramDefinition: ChartDefinition<'ActivityDiagram'> = {
  type: 'ActivityDiagram',
  name: '活动图',
  use: '业务流程步骤、审批流转、带判定的工作流',
  fields: 'graphData 节点 label 为步骤（以 ? 结尾即判定）、id 取 start/end 画起止点；边 label 写流转条件',
  dataShape: 'graph',
  render,
};
