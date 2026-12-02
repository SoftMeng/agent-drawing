import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 多维与高维族样例。 */
export const mvFixtures: {
  ParallelCoordinates: DiagramData;
  ParallelSets: DiagramData;
  ScatterMatrix: DiagramData;
  SmallMultiples: DiagramData;
  TernaryPlot: DiagramData;
  AndrewsPlot: DiagramData;
  GlyphPlot: DiagramData;
  Biplot: DiagramData;
  BubbleLegend: DiagramData;
  ProfileChart: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  ParallelCoordinates: {
    title: '供应商多维对比',
    items: [],
    tableData: {
      headers: ['价格', '时效', '品质', '服务'],
      rows: [
        ['12', '8', '9', '7'],
        ['15', '6', '8', '9'],
        ['9', '9', '6', '5'],
        ['14', '7', '7', '8'],
        ['11', '7', '9', '6'],
      ],
    },
  },
  ParallelSets: {
    title: '用户分群路径',
    items: [],
    tableData: {
      headers: ['渠道', '设备', '转化'],
      rows: [
        ['搜索', '手机', '高'],
        ['搜索', '电脑', '中'],
        ['推荐', '手机', '高'],
        ['推荐', '手机', '中'],
        ['广告', '电脑', '低'],
      ],
    },
  },
  ScatterMatrix: {
    title: '产品特征相关性',
    items: [],
    tableData: {
      headers: ['续航', '重量', '价格', '评分'],
      rows: [
        ['12', '1.2', '3999', '4.6'],
        ['10', '1.6', '2999', '4.2'],
        ['16', '1.4', '4999', '4.7'],
        ['8', '1.1', '1999', '3.9'],
        ['14', '1.8', '4599', '4.4'],
        ['11', '1.3', '3499', '4.3'],
      ],
    },
  },
  SmallMultiples: {
    title: '各大区销售对比',
    items: [
      { id: 's1', group: '华东', label: '一季度', value: 82 },
      { id: 's2', group: '华东', label: '二季度', value: 91 },
      { id: 's3', group: '华东', label: '三季度', value: 74 },
      { id: 's4', group: '华北', label: '一季度', value: 66 },
      { id: 's5', group: '华北', label: '二季度', value: 72 },
      { id: 's6', group: '华北', label: '三季度', value: 80 },
      { id: 's7', group: '华南', label: '一季度', value: 55 },
      { id: 's8', group: '华南', label: '二季度', value: 63 },
      { id: 's9', group: '华南', label: '三季度', value: 58 },
    ],
  },
  TernaryPlot: {
    title: '配方配比分析',
    items: [
      { id: 't1', label: '方案 A', value: 60, secondary: 30, duration: 10 },
      { id: 't2', label: '方案 B', value: 40, secondary: 40, duration: 20 },
      { id: 't3', label: '方案 C', value: 50, secondary: 25, duration: 25 },
      { id: 't4', label: '方案 D', value: 30, secondary: 50, duration: 20 },
      { id: 't5', label: '方案 E', value: 45, secondary: 35, duration: 20 },
    ],
  },
  AndrewsPlot: {
    title: '样本形状聚类',
    items: [],
    tableData: {
      headers: ['D1', 'D2', 'D3', 'D4'],
      rows: [
        ['3', '5', '2', '8'],
        ['2', '4', '3', '9'],
        ['8', '2', '7', '1'],
        ['7', '3', '6', '2'],
        ['5', '5', '5', '5'],
      ],
    },
  },
  GlyphPlot: {
    title: '样本星形分布',
    items: [],
    tableData: {
      headers: ['X', 'Y', '规模', '速度', '成本'],
      rows: [
        ['2', '8', '6', '3', '7'],
        ['5', '6', '8', '5', '4'],
        ['8', '3', '4', '8', '6'],
        ['4', '4', '5', '6', '5'],
        ['7', '7', '7', '2', '3'],
      ],
    },
  },
  Biplot: {
    title: '主成分结构',
    items: [
      { id: 'b1', label: '样本 A', value: 0.6, secondary: -0.4 },
      { id: 'b2', label: '样本 B', value: -0.2, secondary: 0.7 },
      { id: 'b3', label: '样本 C', value: 0.1, secondary: 0.2 },
      { id: 'b4', label: '样本 D', value: -0.7, secondary: -0.5 },
      { id: 'b5', label: '样本 E', value: 0.4, secondary: 0.1 },
    ],
  },
  BubbleLegend: {
    title: '城市规模图例',
    items: [
      { id: 'g1', label: '一线', value: 100 },
      { id: 'g2', label: '新一线', value: 60 },
      { id: 'g3', label: '二线', value: 30 },
      { id: 'g4', label: '其他', value: 10 },
    ],
  },
  ProfileChart: {
    title: '平台能力评估',
    items: [
      { id: 'p1', label: '性能', value: 86 },
      { id: 'p2', label: '稳定性', value: 92 },
      { id: 'p3', label: '易用性', value: 74 },
      { id: 'p4', label: '扩展性', value: 68 },
      { id: 'p5', label: '生态', value: 81 },
      { id: 'p6', label: '文档', value: 59 },
    ],
  },
};
