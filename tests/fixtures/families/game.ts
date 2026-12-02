import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 棋盘与赛事族样例。 */
export const gameFixtures: {
  GameBoard: DiagramData;
  ChessDiagram: DiagramData;
  StandingTable: DiagramData;
  FixtureGrid: DiagramData;
  FormTrend: DiagramData;
  PossessionBar: DiagramData;
  MomentumChart: DiagramData;
  ShotChart: DiagramData;
  HeatZone: DiagramData;
  RaceLap: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  GameBoard: {
    title: '五子棋残局 9×9',
    items: [
      { id: 'p1', label: 'e5', description: '黑' },
      { id: 'p2', label: 'f5', description: '白' },
      { id: 'p3', label: 'e4', description: '白' },
      { id: 'p4', label: 'f4', description: '黑' },
      { id: 'p5', label: 'd5', description: '黑' },
      { id: 'p6', label: 'g5', description: '白' },
    ],
  },
  ChessDiagram: {
    title: '意大利开局',
    items: [
      { id: 'c1', label: 'e1', description: 'K' },
      { id: 'c2', label: 'd1', description: 'Q' },
      { id: 'c3', label: 'c1', description: 'B' },
      { id: 'c4', label: 'b1', description: 'N' },
      { id: 'c5', label: 'a1', description: 'R' },
      { id: 'c6', label: 'e8', description: 'k' },
      { id: 'c7', label: 'd8', description: 'q' },
      { id: 'c8', label: 'e4', description: 'P' },
      { id: 'c9', label: 'e5', description: 'p' },
    ],
  },
  StandingTable: {
    title: '秋季联赛积分榜',
    tableData: {
      headers: ['队伍', '赛', '胜', '平', '负', '积分'],
      rows: [
        ['星城战队', '12', '9', '2', '1', '29'],
        ['江畔队', '12', '8', '2', '2', '26'],
        ['北岭队', '12', '7', '3', '2', '24'],
        ['云溪队', '12', '5', '3', '4', '18'],
      ],
    },
    items: [],
  },
  FixtureGrid: {
    title: '季后赛赛程',
    items: [
      { id: 'f1', group: '半决赛', label: '星城 vs 云溪', description: '周五 19:30' },
      { id: 'f2', group: '半决赛', label: '江畔 vs 北岭', description: '周六 15:00' },
      { id: 'f3', group: '决赛', label: '胜者1 vs 胜者2', description: '下周日 19:00', value: 3 },
    ],
  },
  FormTrend: {
    title: '两队积分走势',
    items: [
      { id: 'f1', group: '星城战队', label: '第1轮', value: 3 },
      { id: 'f2', group: '星城战队', label: '第2轮', value: 6 },
      { id: 'f3', group: '星城战队', label: '第3轮', value: 7 },
      { id: 'f4', group: '星城战队', label: '第4轮', value: 10 },
      { id: 'f5', group: '江畔队', label: '第1轮', value: 1 },
      { id: 'f6', group: '江畔队', label: '第2轮', value: 4 },
      { id: 'f7', group: '江畔队', label: '第3轮', value: 5 },
      { id: 'f8', group: '江畔队', label: '第4轮', value: 8 },
    ],
  },
  PossessionBar: {
    title: '关键场次控球',
    items: [
      { id: 'p1', group: '第 12 轮', label: '星城战队', value: 34 },
      { id: 'p2', group: '第 12 轮', label: '云溪队', value: 26 },
      { id: 'p3', group: '第 13 轮', label: '星城战队', value: 29 },
      { id: 'p4', group: '第 13 轮', label: '江畔队', value: 31 },
    ],
  },
  MomentumChart: {
    title: '比赛势头变化',
    items: [
      { id: 'm1', label: '10′', value: 30 },
      { id: 'm2', label: '25′', value: -12 },
      { id: 'm3', label: '40′', value: 46 },
      { id: 'm4', label: '55′', value: -38 },
      { id: 'm5', label: '70′', value: 52 },
      { id: 'm6', label: '85′', value: -20 },
    ],
  },
  ShotChart: {
    title: '半场射门落点',
    items: [
      { id: 'h1', label: '罚球线', value: 78, secondary: 42, description: '命中' },
      { id: 'h2', label: '左翼', value: 52, secondary: 60, description: '三分命中' },
      { id: 'h3', label: '右翼', value: 88, secondary: 30, description: '未中' },
      { id: 'h4', label: '弧顶', value: 64, secondary: 74, description: '命中' },
      { id: 'h5', label: '底角', value: 34, secondary: 52, description: '未中' },
      { id: 'h6', label: '篮下', value: 92, secondary: 56, description: '命中' },
    ],
  },
  HeatZone: {
    title: '跑动热区',
    items: [
      { id: 'z1', group: '后场', label: '左路', value: 32 },
      { id: 'z2', group: '后场', label: '中路', value: 54 },
      { id: 'z3', group: '中场', label: '中路', value: 88 },
      { id: 'z4', group: '中场', label: '右路', value: 47 },
      { id: 'z5', group: '前场', label: '中路', value: 66 },
      { id: 'z6', group: '前场', label: '右路', value: 38 },
    ],
  },
  RaceLap: {
    title: '正赛圈速记录',
    items: [
      { id: 'l1', label: '第1圈', value: 96.2 },
      { id: 'l2', label: '第2圈', value: 94.8 },
      { id: 'l3', label: '第3圈', value: 93.9 },
      { id: 'l4', label: '第4圈', value: 95.1 },
      { id: 'l5', label: '第5圈', value: 94.2 },
    ],
  },
};
