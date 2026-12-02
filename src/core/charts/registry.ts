import type { ChartContext, ChartDefinition, DataShape } from './definition.js';
import { BasicDefinitions } from './catalog/basic.js';
import { HierarchyDefinitions } from './catalog/hierarchy.js';
import { BoardDefinitions } from './catalog/board.js';
import { RingDefinitions } from './catalog/ring.js';
import { DiagramDefinitions } from './catalog/diagram.js';
import { StatsDefinitions } from './catalog/stats.js';
import { TimeDefinitions } from './catalog/time.js';
import { NetworkDefinitions } from './catalog/network.js';
import { PolarDefinitions } from './catalog/polar.js';
import { CardsDefinitions } from './catalog/cards.js';
import { UmlDefinitions } from './catalog/uml.js';
import { ProcessDefinitions } from './catalog/process.js';
import { MvDefinitions } from './catalog/mv.js';
import { FinanceDefinitions } from './catalog/finance.js';
import { GeoDefinitions } from './catalog/geo.js';
import { VersioningDefinitions } from './catalog/versioning.js';
import { EngineeringDefinitions } from './catalog/engineering.js';
import { HealthDefinitions } from './catalog/health.js';
import { EducationDefinitions } from './catalog/education.js';
import { SupplyChainDefinitions } from './catalog/supply-chain.js';
import { SocialDefinitions } from './catalog/social.js';
import { IsometricDefinitions } from './catalog/isometric.js';
import { PictogramDefinitions } from './catalog/pictogram.js';
import { MeterDefinitions } from './catalog/meter.js';
import { VersusDefinitions } from './catalog/versus.js';
import { DesignDefinitions } from './catalog/design.js';
import { ScienceDefinitions } from './catalog/science.js';
import { GameDefinitions } from './catalog/game.js';
import { StatementDefinitions } from './catalog/statement.js';
import { PlanningDefinitions } from './catalog/planning.js';

/**
 * 图表类型的事实源。
 * 类型清单、目录、AI 提示词、MCP/CLI 枚举全部从这里派生 —— 新增类型只需加一个文件，
 * 并把定义挂进对应 catalog 组。
 */
export const CHART_DEFINITIONS = [
  ...BasicDefinitions,
  ...HierarchyDefinitions,
  ...BoardDefinitions,
  ...RingDefinitions,
  ...DiagramDefinitions,
  ...StatsDefinitions,
  ...TimeDefinitions,
  ...NetworkDefinitions,
  ...PolarDefinitions,
  ...CardsDefinitions,
  ...UmlDefinitions,
  ...ProcessDefinitions,
  ...MvDefinitions,
  ...FinanceDefinitions,
  ...GeoDefinitions,
  ...EngineeringDefinitions,
  ...VersioningDefinitions,
  ...HealthDefinitions,
  ...EducationDefinitions,
  ...SupplyChainDefinitions,
  ...SocialDefinitions,
  ...IsometricDefinitions,
  ...PictogramDefinitions,
  ...MeterDefinitions,
  ...VersusDefinitions,
  ...DesignDefinitions,
  ...ScienceDefinitions,
  ...GameDefinitions,
  ...StatementDefinitions,
  ...PlanningDefinitions,
];

export type DiagramType = (typeof CHART_DEFINITIONS)[number]['type'];

export const DIAGRAM_TYPES = CHART_DEFINITIONS.map((definition) => definition.type) as DiagramType[];

export const CHARTS: Record<DiagramType, ChartDefinition['render']> = Object.fromEntries(
  CHART_DEFINITIONS.map((definition) => [definition.type, definition.render]),
) as Record<DiagramType, ChartDefinition['render']>;

export interface ChartCatalogEntry {
  type: DiagramType;
  name: string;
  use: string;
  fields: string;
  dataShape: DataShape;
}

export const CHART_CATALOG: ChartCatalogEntry[] = CHART_DEFINITIONS.map((definition) => ({
  type: definition.type,
  name: definition.name,
  use: definition.use,
  fields: definition.fields,
  dataShape: definition.dataShape,
}));

export function dataShapeOf(type: DiagramType): DataShape {
  return CHART_CATALOG.find((entry) => entry.type === type)?.dataShape ?? 'items';
}

export function renderChart(ctx: ChartContext): string {
  const renderer = CHARTS[ctx.options.type];
  if (!renderer) {
    throw new Error(`No renderer registered for type: ${ctx.options.type}`);
  }
  return renderer(ctx);
}
