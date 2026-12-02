import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, {
    rankdir: 'LR',
    defaultKind: undefined,
    dashed: undefined,
  });
}

export const c4ContextDiagramDefinition: ChartDefinition<'C4ContextDiagram'> = {
  type: 'C4ContextDiagram',
  name: 'C4上下文图',
  use: '系统上下文、用户与外部系统、边界沟通',
  fields: 'graphData 节点用 «person» «system» 标构造型、description 换行分隔职责；边 label 写交互',
  dataShape: 'graph',
  render,
};
