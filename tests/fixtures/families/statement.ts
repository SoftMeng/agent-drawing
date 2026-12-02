import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 财务报表族样例。 */
export const statementFixtures: {
  BalanceSheetChart: DiagramData;
  CashflowDiagram: DiagramData;
  CostBreakdown: DiagramData;
  MarginBridge: DiagramData;
  BudgetVariance: DiagramData;
  RunwayChart: DiagramData;
  BurnRate: DiagramData;
  HeadcountPlan: DiagramData;
  CapexTimeline: DiagramData;
  UnitBreakdown: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  BalanceSheetChart: {
    title: '年末资产负债对照',
    items: [
      { id: 'a1', group: '资产', label: '货币资金', value: 860 },
      { id: 'a2', group: '资产', label: '应收账款', value: 420 },
      { id: 'a3', group: '资产', label: '存货', value: 300 },
      { id: 'a4', group: '资产', label: '设备净值', value: 520 },
      { id: 'l1', group: '负债', label: '应付账款', value: 380 },
      { id: 'l2', group: '负债', label: '短期借款', value: 260 },
      { id: 'l3', group: '负债', label: '长期借款', value: 540 },
    ],
  },
  CashflowDiagram: {
    title: '本季度现金流',
    items: [
      { id: 'c1', group: '经营活动', label: '销售回款', value: 920 },
      { id: 'c2', group: '经营活动', label: '供应商支出', value: -540 },
      { id: 'c3', group: '经营活动', label: '人力支出', value: -320 },
      { id: 'c4', group: '投资活动', label: '设备采购', value: -260 },
      { id: 'c5', group: '筹资活动', label: '新增借款', value: 400 },
      { id: 'c6', group: '筹资活动', label: '还本付息', value: -180 },
    ],
  },
  CostBreakdown: {
    title: '产品成本构成',
    items: [
      { id: 's1', label: '原材料', value: 380 },
      { id: 's2', label: '人工', value: 240 },
      { id: 's3', label: '制造费用', value: 150 },
      { id: 's4', label: '物流仓储', value: 90 },
      { id: 's5', label: '包装', value: 60 },
    ],
  },
  MarginBridge: {
    title: '毛利率桥',
    items: [
      { id: 'm1', label: '收入', value: 1200 },
      { id: 'm2', label: '原材料', value: -380 },
      { id: 'm3', label: '人工', value: -240 },
      { id: 'm4', label: '制造费用', value: -150 },
      { id: 'm5', label: '其他', value: -80 },
    ],
  },
  BudgetVariance: {
    title: '季度预算执行',
    items: [
      { id: 'b1', label: '市场投放', value: 320, secondary: 300 },
      { id: 'b2', label: '研发支出', value: 410, secondary: 450 },
      { id: 'b3', label: '行政办公', value: 96, secondary: 110 },
      { id: 'b4', label: '差旅费', value: 88, secondary: 80 },
    ],
  },
  RunwayChart: {
    title: '账上现金跑道',
    items: [
      { id: 'r1', label: '1月', value: 1200 },
      { id: 'r2', label: '2月', value: 1120 },
      { id: 'r3', label: '3月', value: 1010 },
      { id: 'r4', label: '4月', value: 930 },
      { id: 'r5', label: '5月', value: 820 },
      { id: 'r6', label: '6月', value: 700 },
    ],
  },
  BurnRate: {
    title: '月度净消耗',
    items: [
      { id: 'n1', label: '1月', value: -86 },
      { id: 'n2', label: '2月', value: -92 },
      { id: 'n3', label: '3月', value: -110 },
      { id: 'n4', label: '4月', value: -78 },
      { id: 'n5', label: '5月', value: -95 },
      { id: 'n6', label: '6月', value: -120 },
    ],
  },
  HeadcountPlan: {
    title: '各部门编制盘点',
    items: [
      { id: 'h1', label: '研发部', value: 42, secondary: 50 },
      { id: 'h2', label: '销售部', value: 28, secondary: 30 },
      { id: 'h3', label: '市场部', value: 12, secondary: 12 },
      { id: 'h4', label: '客户成功', value: 9, secondary: 14 },
    ],
  },
  CapexTimeline: {
    title: '年度资本开支计划',
    items: [
      { id: 't1', label: '数据中心扩建', value: 520, description: 'Q1' },
      { id: 't2', label: '生产线自动化', value: 360, description: 'Q2' },
      { id: 't3', label: '办公场地装修', value: 180, description: 'Q3' },
      { id: 't4', label: '测试设备采购', value: 140, description: 'Q4' },
    ],
  },
  UnitBreakdown: {
    title: '单客单位经济',
    items: [
      { id: 'u1', label: '客单价', value: 480 },
      { id: 'u2', label: '原料成本', value: 150 },
      { id: 'u3', label: '履约配送', value: 60 },
      { id: 'u4', label: '获客分摊', value: 90 },
      { id: 'u5', label: '单位贡献', value: 180 },
    ],
  },
};
