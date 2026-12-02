import type { ChartContext, ChartDefinition } from './definition.js';
import { renderUmlGraph } from './uml-diagram.js';

function render(ctx: ChartContext): string {
  return renderUmlGraph(ctx, {
    rankdir: 'TB',
    defaultKind: undefined,
    dashed: undefined,
  });
}

export const blockDiagramDefinition: ChartDefinition<'BlockDiagram'> = {
  type: 'BlockDiagram',
  name: '框图',
  use: '系统框图、信号流、模块连接',
  fields: 'graphData 节点 label 为模块名、description 换行分隔说明；边 label 写连接',
  dataShape: 'graph',
  render,
};
