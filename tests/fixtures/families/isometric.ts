import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 伪三维与等距族样例。 */
export const isometricFixtures: {
  IsometricBar: DiagramData;
  Bar3D: DiagramData;
  IsoCube: DiagramData;
  StaircaseChart: DiagramData;
  StepPyramid: DiagramData;
  LayerStack: DiagramData;
  IsoMap: DiagramData;
  CubeGrid: DiagramData;
  TerraceChart: DiagramData;
  PrismChart: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  IsometricBar: {
    title: '季度营收立体对比',
    items: [
      { id: 'b1', label: '一季度', value: 860 },
      { id: 'b2', label: '二季度', value: 1120 },
      { id: 'b3', label: '三季度', value: 980 },
      { id: 'b4', label: '四季度', value: 1450 },
    ],
  },
  Bar3D: {
    title: '产品线销量对比',
    items: [
      { id: 'd1', group: '线上', label: '华东', value: 320 },
      { id: 'd2', group: '线上', label: '华南', value: 260 },
      { id: 'd3', group: '线上', label: '华北', value: 190 },
      { id: 'd4', group: '线下', label: '华东', value: 210 },
      { id: 'd5', group: '线下', label: '华南', value: 280 },
      { id: 'd6', group: '线下', label: '华北', value: 150 },
    ],
  },
  IsoCube: {
    title: '项目体量一览',
    items: [
      { id: 'c1', label: '官网改版', value: 40 },
      { id: 'c2', label: '会员体系', value: 90 },
      { id: 'c3', label: '数据看板', value: 65 },
      { id: 'c4', label: '开放平台', value: 120 },
      { id: 'c5', label: '移动端', value: 75 },
    ],
  },
  StaircaseChart: {
    title: '客户成长阶梯',
    items: [
      { id: 's1', label: '试用', description: '注册即用' },
      { id: 's2', label: '标准版', description: '团队协作' },
      { id: 's3', label: '专业版', description: '高级权限' },
      { id: 's4', label: '旗舰版', description: '专属支持' },
    ],
  },
  StepPyramid: {
    title: '会员分层',
    items: [
      { id: 'p1', label: '普通会员', description: '4.2 万人' },
      { id: 'p2', label: '银卡会员', description: '1.1 万人' },
      { id: 'p3', label: '金卡会员', description: '3800 人' },
      { id: 'p4', label: '钻石会员', description: '620 人' },
    ],
  },
  LayerStack: {
    title: '平台技术栈分层',
    items: [
      { id: 'l1', label: '接入层', description: '网关与限流' },
      { id: 'l2', label: '服务层', description: '业务微服务' },
      { id: 'l3', label: '数据层', description: '库与缓存' },
      { id: 'l4', label: '基础设施', description: '容器与监控' },
    ],
  },
  IsoMap: {
    title: '门店网格产出',
    items: [
      { id: 'm1', group: '一排', label: 'A 位', value: 82 },
      { id: 'm2', group: '一排', label: 'B 位', value: 64 },
      { id: 'm3', group: '一排', label: 'C 位', value: 91 },
      { id: 'm4', group: '二排', label: 'A 位', value: 55 },
      { id: 'm5', group: '二排', label: 'B 位', value: 73 },
      { id: 'm6', group: '二排', label: 'C 位', value: 47 },
    ],
  },
  CubeGrid: {
    title: '班组产能矩阵',
    items: [
      { id: 'g1', group: '早班', label: '缝制', value: 420 },
      { id: 'g2', group: '早班', label: '质检', value: 360 },
      { id: 'g3', group: '早班', label: '包装', value: 300 },
      { id: 'g4', group: '中班', label: '缝制', value: 380 },
      { id: 'g5', group: '中班', label: '质检', value: 410 },
      { id: 'g6', group: '中班', label: '包装', value: 280 },
    ],
  },
  TerraceChart: {
    title: '渠道层级收益',
    items: [
      { id: 't1', label: '直营大客户', description: '贡献 45%' },
      { id: 't2', label: '区域代理', description: '贡献 30%' },
      { id: 't3', label: '线上分销', description: '贡献 18%' },
      { id: 't4', label: '零售散单', description: '贡献 7%' },
    ],
  },
  PrismChart: {
    title: '渠道贡献棱柱',
    items: [
      { id: 'r1', label: '直营', value: 450 },
      { id: 'r2', label: '代理', value: 300 },
      { id: 'r3', label: '线上', value: 180 },
      { id: 'r4', label: '零售', value: 70 },
    ],
  },
};
