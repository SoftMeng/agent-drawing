import type { ChartDefinition } from '../definition.js';
import { balanceSheetChartDefinition } from '../balance-sheet-chart.js';
import { cashflowDiagramDefinition } from '../cashflow-diagram.js';
import { costBreakdownDefinition } from '../cost-breakdown.js';
import { marginBridgeDefinition } from '../margin-bridge.js';
import { budgetVarianceDefinition } from '../budget-variance.js';
import { runwayChartDefinition } from '../runway-chart.js';
import { burnRateDefinition } from '../burn-rate.js';
import { headcountPlanDefinition } from '../headcount-plan.js';
import { capexTimelineDefinition } from '../capex-timeline.js';
import { unitBreakdownDefinition } from '../unit-breakdown.js';

/** 财务报表：10 种。 */
export const StatementDefinitions = [
  balanceSheetChartDefinition,
  cashflowDiagramDefinition,
  costBreakdownDefinition,
  marginBridgeDefinition,
  budgetVarianceDefinition,
  runwayChartDefinition,
  burnRateDefinition,
  headcountPlanDefinition,
  capexTimelineDefinition,
  unitBreakdownDefinition,
] as const;
