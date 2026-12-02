import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 科学统计族样例。 */
export const scienceFixtures: {
  QqPlot: DiagramData;
  ResidualPlot: DiagramData;
  RegressionScatter: DiagramData;
  ControlChart: DiagramData;
  SpectralPlot: DiagramData;
  MarginalHistogram: DiagramData;
  ContourDensity: DiagramData;
  PowerCurve: DiagramData;
  RocCurve: DiagramData;
  PrecisionRecall: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  QqPlot: {
    title: '残差正态性检验',
    items: [
      { id: 'q1', label: '0.05', value: -1.6, secondary: -1.4 },
      { id: 'q2', label: '0.25', value: -0.67, secondary: -0.75 },
      { id: 'q3', label: '0.5', value: 0, secondary: 0.06 },
      { id: 'q4', label: '0.75', value: 0.67, secondary: 0.6 },
      { id: 'q5', label: '0.95', value: 1.6, secondary: 1.5 },
    ],
  },
  ResidualPlot: {
    title: '回归残差诊断',
    items: [
      { id: 'r1', label: '1', value: 120, secondary: -18 },
      { id: 'r2', label: '2', value: 210, secondary: 9 },
      { id: 'r3', label: '3', value: 305, secondary: -4 },
      { id: 'r4', label: '4', value: 380, secondary: 24 },
      { id: 'r5', label: '5', value: 470, secondary: -30 },
      { id: 'r6', label: '6', value: 560, secondary: 6 },
    ],
  },
  RegressionScatter: {
    title: '广告投入与销量',
    items: [
      { id: 's1', label: '1 月', value: 12, secondary: 320 },
      { id: 's2', label: '2 月', value: 18, secondary: 410 },
      { id: 's3', label: '3 月', value: 25, secondary: 520 },
      { id: 's4', label: '4 月', value: 30, secondary: 560 },
      { id: 's5', label: '5 月', value: 38, secondary: 680 },
      { id: 's6', label: '6 月', value: 44, secondary: 710 },
    ],
  },
  ControlChart: {
    title: '灌装重量控制',
    items: [
      { id: 'c1', label: '批1', value: 502 },
      { id: 'c2', label: '批2', value: 498 },
      { id: 'c3', label: '批3', value: 505 },
      { id: 'c4', label: '批4', value: 516 },
      { id: 'c5', label: '批5', value: 499 },
      { id: 'c6', label: '批6', value: 501 },
      { id: 'c7', label: '批7', value: 497 },
    ],
  },
  SpectralPlot: {
    title: '设备振动频谱',
    items: [
      { id: 'p1', label: '10Hz', value: 6 },
      { id: 'p2', label: '20Hz', value: 12 },
      { id: 'p3', label: '30Hz', value: 48 },
      { id: 'p4', label: '40Hz', value: 18 },
      { id: 'p5', label: '50Hz', value: 9 },
      { id: 'p6', label: '60Hz', value: 5 },
    ],
  },
  MarginalHistogram: {
    title: '客户价值分布',
    items: [
      { id: 'm1', label: '1', value: 12, secondary: 30 },
      { id: 'm2', label: '2', value: 24, secondary: 42 },
      { id: 'm3', label: '3', value: 38, secondary: 55 },
      { id: 'm4', label: '4', value: 52, secondary: 48 },
      { id: 'm5', label: '5', value: 66, secondary: 62 },
      { id: 'm6', label: '6', value: 80, secondary: 70 },
    ],
  },
  ContourDensity: {
    title: '门店客流密度',
    items: [
      { id: 'd1', label: '1', value: 10, secondary: 20 },
      { id: 'd2', label: '2', value: 14, secondary: 24 },
      { id: 'd3', label: '3', value: 18, secondary: 28 },
      { id: 'd4', label: '4', value: 40, secondary: 55 },
      { id: 'd5', label: '5', value: 44, secondary: 60 },
      { id: 'd6', label: '6', value: 48, secondary: 52 },
      { id: 'd7', label: '7', value: 70, secondary: 78 },
    ],
  },
  PowerCurve: {
    title: 'A/B 实验功效分析',
    items: [
      { id: 'w1', group: 'n=500', label: '小效应', value: 0.42 },
      { id: 'w2', group: 'n=500', label: '中效应', value: 0.78 },
      { id: 'w3', group: 'n=500', label: '大效应', value: 0.96 },
      { id: 'w4', group: 'n=2000', label: '小效应', value: 0.8 },
      { id: 'w5', group: 'n=2000', label: '中效应', value: 0.99 },
      { id: 'w6', group: 'n=2000', label: '大效应', value: 1 },
    ],
  },
  RocCurve: {
    title: '流失预测模型',
    items: [
      { id: 'o1', label: '阈值1.0', value: 0, secondary: 0 },
      { id: 'o2', label: '阈值0.8', value: 0.08, secondary: 0.45 },
      { id: 'o3', label: '阈值0.6', value: 0.2, secondary: 0.68 },
      { id: 'o4', label: '阈值0.4', value: 0.38, secondary: 0.82 },
      { id: 'o5', label: '阈值0.2', value: 0.62, secondary: 0.93 },
      { id: 'o6', label: '阈值0', value: 1, secondary: 1 },
    ],
  },
  PrecisionRecall: {
    title: '异常检测精度',
    items: [
      { id: 'e1', label: '阈值0.9', value: 0.12, secondary: 0.98 },
      { id: 'e2', label: '阈值0.7', value: 0.3, secondary: 0.94 },
      { id: 'e3', label: '阈值0.5', value: 0.52, secondary: 0.86 },
      { id: 'e4', label: '阈值0.3', value: 0.74, secondary: 0.7 },
      { id: 'e5', label: '阈值0.1', value: 0.95, secondary: 0.42 },
    ],
  },
};
