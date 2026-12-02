import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 地理与空间族样例（示意级，不接真实地图）。 */
export const geoFixtures: {
  RouteMap: DiagramData;
  ContourPlot: DiagramData;
  TerrainProfile: DiagramData;
  FlowMap: DiagramData;
  CoverageMap: DiagramData;
  FloorPlan: DiagramData;
  SitePlan: DiagramData;
  JourneyLine: DiagramData;
  ZoneChoropleth: DiagramData;
  ElevationBand: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  RouteMap: {
    title: '双线运营路线',
    items: [
      { id: 'r1', group: '1 号线', label: '西站', value: 1 },
      { id: 'r2', group: '1 号线', label: '会展中心', value: 2 },
      { id: 'r3', group: '1 号线', label: '中环', value: 3 },
      { id: 'r4', group: '1 号线', label: '东港', value: 4 },
      { id: 'r5', group: '2 号线', label: '南门', value: 1 },
      { id: 'r6', group: '2 号线', label: '体育中心', value: 2 },
      { id: 'r7', group: '2 号线', label: '北园', value: 3 },
    ],
  },
  ContourPlot: {
    title: '地形等高线',
    items: [
      { id: 'c1', group: '主峰', label: 'A 点', value: 880 },
      { id: 'c2', group: '主峰', label: 'B 点', value: 620 },
      { id: 'c3', group: '副峰', label: 'C 点', value: 540 },
      { id: 'c4', group: '副峰', label: 'D 点', value: 380 },
      { id: 'c5', group: '副峰', label: 'E 点', value: 260 },
    ],
  },
  TerrainProfile: {
    title: '线路纵断面',
    items: [
      { id: 't1', label: '0km', value: 12 },
      { id: 't2', label: '2km', value: 48 },
      { id: 't3', label: '4km', value: 86 },
      { id: 't4', label: '6km', value: 64 },
      { id: 't5', label: '8km', value: 30 },
      { id: 't6', label: '10km', value: 8 },
    ],
  },
  FlowMap: {
    title: '客流出向',
    items: [
      { id: 'f1', label: '华北', group: '华东', value: 320 },
      { id: 'f2', label: '华北', group: '华南', value: 180 },
      { id: 'f3', label: '华东', group: '西南', value: 210 },
      { id: 'f4', label: '华中', group: '华东', value: 150 },
      { id: 'f5', label: '华南', group: '华南', value: 90 },
    ],
  },
  CoverageMap: {
    title: '网点服务覆盖',
    items: [
      { id: 'v1', group: '核心区', label: '核心', value: 92 },
      { id: 'v2', group: '覆盖区', label: '覆盖', value: 68 },
      { id: 'v3', group: '辐射区', label: '辐射', value: 35 },
    ],
  },
  FloorPlan: {
    title: '一层平面布局',
    items: [
      { id: 'p1', group: '办公区', label: '大会议室', value: 60 },
      { id: 'p2', group: '办公区', label: '研发区', value: 90 },
      { id: 'p3', group: '办公区', label: '洽谈室', value: 25 },
      { id: 'p4', group: '服务区', label: '前台', value: 30 },
      { id: 'p5', group: '服务区', label: '休息区', value: 40 },
    ],
  },
  SitePlan: {
    title: '配送站点布局',
    items: [
      { id: 's1', group: '城北', label: '北苑站', value: 320 },
      { id: 's2', group: '城北', label: '望京站', value: 180 },
      { id: 's3', group: '城南', label: '亦庄站', value: 260 },
      { id: 's4', group: '城南', label: '亦庄分站', value: 120 },
    ],
  },
  JourneyLine: {
    title: '城际线路里程',
    items: [
      { id: 'j1', group: 'G1 线', label: '起点站', value: 0 },
      { id: 'j2', group: 'G1 线', label: '中间站', value: 58 },
      { id: 'j3', group: 'G1 线', label: '终点站', value: 132 },
      { id: 'j4', group: 'G2 线', label: '支线站', value: 0 },
      { id: 'j5', group: 'G2 线', label: '支线终点', value: 74 },
    ],
  },
  ZoneChoropleth: {
    title: '片区指标分布',
    items: [
      { id: 'z1', group: '城东', label: '园区', value: 86 },
      { id: 'z2', group: '城西', label: '园区', value: 62 },
      { id: 'z3', group: '城南', label: '片区', value: 45 },
      { id: 'z4', group: '城北', label: '片区', value: 73 },
      { id: 'z5', group: '开发区', label: '园区', value: 91 },
      { id: 'z6', group: '老城区', label: '片区', value: 38 },
    ],
  },
  ElevationBand: {
    title: '站点海拔分布',
    items: [
      { id: 'e1', group: '0-500m', label: 'A', value: 120 },
      { id: 'e2', group: '0-500m', label: 'B', value: 260 },
      { id: 'e3', group: '500-1000m', label: 'C', value: 880 },
      { id: 'e4', group: '500-1000m', label: 'D', value: 640 },
      { id: 'e5', group: '1000-1500m', label: 'E', value: 1420 },
      { id: 'e6', group: '1000-1500m', label: 'F', value: 1180 },
      { id: 'e7', group: '1500m+', label: 'G', value: 1860 },
    ],
  },
};
