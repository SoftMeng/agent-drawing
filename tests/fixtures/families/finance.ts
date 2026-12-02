import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 金融行情族样例。 */
export const financeFixtures: {
  VolumeBars: DiagramData;
  DepthChart: DiagramData;
  EquityCurve: DiagramData;
  DrawdownCurve: DiagramData;
  PayoffDiagram: DiagramData;
  ForecastBand: DiagramData;
  RiskReturnScatter: DiagramData;
  PortfolioAllocation: DiagramData;
  YieldCurve: DiagramData;
  OrderBookDepth: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  VolumeBars: {
    title: '标的量价走势',
    items: [
      { id: 'd1', label: '3月', value: 120, secondary: 18.2 },
      { id: 'd2', label: '4月', value: 168, secondary: 19.4 },
      { id: 'd3', label: '5月', value: 96, secondary: 18.6 },
      { id: 'd4', label: '6月', value: 210, secondary: 21.3 },
      { id: 'd5', label: '7月', value: 186, secondary: 20.7 },
      { id: 'd6', label: '8月', value: 142, secondary: 19.8 },
    ],
  },
  DepthChart: {
    title: '盘口挂单深度',
    items: [
      { id: 'b1', group: '买盘', label: '18.0', value: 120 },
      { id: 'b2', group: '买盘', label: '18.1', value: 260 },
      { id: 'b3', group: '买盘', label: '18.2', value: 410 },
      { id: 'b4', group: '卖盘', label: '18.4', value: 180 },
      { id: 'b5', group: '卖盘', label: '18.5', value: 320 },
      { id: 'b6', group: '卖盘', label: '18.6', value: 520 },
    ],
  },
  EquityCurve: {
    title: '组合净值走势',
    items: [
      { id: 'e1', label: '1月', value: 1.0 },
      { id: 'e2', label: '2月', value: 1.08 },
      { id: 'e3', label: '3月', value: 1.04 },
      { id: 'e4', label: '4月', value: 1.19 },
      { id: 'e5', label: '5月', value: 1.26 },
      { id: 'e6', label: '6月', value: 1.21 },
      { id: 'e7', label: '7月', value: 1.35 },
    ],
  },
  DrawdownCurve: {
    title: '策略回撤',
    items: [
      { id: 'r1', label: '1月', value: 1.0 },
      { id: 'r2', label: '2月', value: 1.08 },
      { id: 'r3', label: '3月', value: 0.97 },
      { id: 'r4', label: '4月', value: 1.12 },
      { id: 'r5', label: '5月', value: 1.05 },
      { id: 'r6', label: '6月', value: 1.18 },
      { id: 'r7', label: '7月', value: 1.24 },
    ],
  },
  PayoffDiagram: {
    title: '看涨期权收益结构',
    items: [
      { id: 'p1', label: '16', value: -200 },
      { id: 'p2', label: '18', value: -100 },
      { id: 'p3', label: '20', value: 0 },
      { id: 'p4', label: '22', value: 200 },
      { id: 'p5', label: '24', value: 400 },
    ],
  },
  ForecastBand: {
    title: '未来季度需求预测',
    items: [
      { id: 'f1', label: 'Q1', value: 120, secondary: 138, duration: 104 },
      { id: 'f2', label: 'Q2', value: 145, secondary: 168, duration: 122 },
      { id: 'f3', label: 'Q3', value: 168, secondary: 196, duration: 140 },
      { id: 'f4', label: 'Q4', value: 152, secondary: 182, duration: 126 },
    ],
  },
  RiskReturnScatter: {
    title: '资产风险收益对比',
    items: [
      { id: 'a1', label: '股票型', value: 12.4, secondary: 18 },
      { id: 'a2', label: '债券型', value: 4.1, secondary: 6 },
      { id: 'a3', label: '货币型', value: 1.8, secondary: 1 },
      { id: 'a4', label: '商品型', value: 8.6, secondary: 15 },
      { id: 'a5', label: '混合型', value: 9.2, secondary: 11 },
    ],
  },
  PortfolioAllocation: {
    title: '资产配置方案',
    items: [
      { id: 'w1', label: '股票', value: 45 },
      { id: 'w2', label: '债券', value: 30 },
      { id: 'w3', label: '现金', value: 15 },
      { id: 'w4', label: '商品', value: 10 },
    ],
  },
  YieldCurve: {
    title: '国债收益率曲线',
    items: [
      { id: 'y1', label: '3月', value: 1.72 },
      { id: 'y2', label: '1年', value: 1.85 },
      { id: 'y3', label: '3年', value: 2.06 },
      { id: 'y4', label: '5年', value: 2.24 },
      { id: 'y5', label: '10年', value: 2.58 },
    ],
  },
  OrderBookDepth: {
    title: '订单簿累计深度',
    items: [
      { id: 'o1', group: '买盘', label: '17.8', value: 240 },
      { id: 'o2', group: '买盘', label: '17.9', value: 380 },
      { id: 'o3', group: '买盘', label: '18.0', value: 610 },
      { id: 'o4', group: '卖盘', label: '18.0', value: 420 },
      { id: 'o5', group: '卖盘', label: '18.1', value: 560 },
      { id: 'o6', group: '卖盘', label: '18.2', value: 760 },
    ],
  },
};
