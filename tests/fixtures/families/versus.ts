import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 对抗与排名族样例。 */
export const versusFixtures: {
  VersusCard: DiagramData;
  BeforeAfter: DiagramData;
  DiffHighlight: DiagramData;
  SplitBar: DiagramData;
  StackedCompare: DiagramData;
  RankingPodium: DiagramData;
  RankList: DiagramData;
  MatchBracket: DiagramData;
  TournamentTree: DiagramData;
  FormGuide: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  VersusCard: {
    title: '新旧方案对比',
    items: [
      { id: 'v1', group: '现有方案', label: '部署时长(分)', value: 45 },
      { id: 'v2', group: '现有方案', label: '回滚耗时(分)', value: 20 },
      { id: 'v3', group: '现有方案', label: '发布成功率(%)', value: 92 },
      { id: 'v4', group: '蓝绿方案', label: '部署时长(分)', value: 12 },
      { id: 'v5', group: '蓝绿方案', label: '回滚耗时(分)', value: 3 },
      { id: 'v6', group: '蓝绿方案', label: '发布成功率(%)', value: 99 },
    ],
  },
  BeforeAfter: {
    title: '性能优化前后',
    items: [
      { id: 'a1', label: '首页加载(ms)', value: 2400, secondary: 1100 },
      { id: 'a2', label: '接口 P95(ms)', value: 860, secondary: 420 },
      { id: 'a3', label: '包体积(KB)', value: 1850, secondary: 990 },
      { id: 'a4', label: '首屏请求数', value: 42, secondary: 18 },
    ],
  },
  DiffHighlight: {
    title: '配置迁移核对',
    items: [
      { id: 'd1', label: '超时时间(s)', value: 30, secondary: 15 },
      { id: 'd2', label: '重试次数', value: 3, secondary: 3 },
      { id: 'd3', label: '连接池', value: 20, secondary: 50 },
      { id: 'd4', label: '日志级别', value: 2, secondary: 1 },
    ],
  },
  SplitBar: {
    title: '用户来源构成',
    items: [
      { id: 's1', label: '新客占比', value: 42, secondary: 58 },
      { id: 's2', label: '移动端占比', value: 71, secondary: 29 },
      { id: 's3', label: '会员占比', value: 33, secondary: 67 },
    ],
  },
  StackedCompare: {
    title: '预算构成对比',
    items: [
      { id: 'c1', group: '研发预算', label: '人力', value: 620 },
      { id: 'c2', group: '研发预算', label: '云资源', value: 210 },
      { id: 'c3', group: '研发预算', label: '采购', value: 90 },
      { id: 'c4', group: '市场预算', label: '投放', value: 380 },
      { id: 'c5', group: '市场预算', label: '活动', value: 150 },
      { id: 'c6', group: '市场预算', label: '人力', value: 120 },
    ],
  },
  RankingPodium: {
    title: '月度销售前三',
    items: [
      { id: 'p1', label: '赵敏', value: 486 },
      { id: 'p2', label: '李长风', value: 452 },
      { id: 'p3', label: '王砚秋', value: 431 },
    ],
  },
  RankList: {
    title: '团队绩效排名',
    items: [
      { id: 'r1', label: '交付一组', value: 96, description: '综合 96' },
      { id: 'r2', label: '交付三组', value: 91, description: '综合 91' },
      { id: 'r3', label: '交付二组', value: 87, description: '综合 87' },
      { id: 'r4', label: '交付五组', value: 82, description: '综合 82' },
      { id: 'r5', label: '交付四组', value: 74, description: '综合 74' },
    ],
  },
  MatchBracket: {
    title: '城市赛对阵',
    items: [
      { id: 'm1', label: '星城战队', description: '2:1' },
      { id: 'm2', label: '江畔队', parentId: 'm1', description: '2:0' },
      { id: 'm3', label: '北岭队', parentId: 'm2' },
      { id: 'm4', label: '云溪队', parentId: 'm2' },
      { id: 'm5', label: '城南队', parentId: 'm1' },
      { id: 'm6', label: '曙光队', parentId: 'm1' },
    ],
  },
  TournamentTree: {
    title: '杯赛晋级树',
    items: [
      { id: 't1', label: '冠军' },
      { id: 't2', label: '决赛 A', parentId: 't1' },
      { id: 't3', label: '决赛 B', parentId: 't1' },
      { id: 't4', label: '半队甲', parentId: 't2' },
      { id: 't5', label: '半队乙', parentId: 't2' },
      { id: 't6', label: '半队丙', parentId: 't3' },
      { id: 't7', label: '半队丁', parentId: 't3' },
    ],
  },
  FormGuide: {
    title: '联赛近期战绩',
    items: [
      { id: 'g1', group: '星城战队', label: '胜' },
      { id: 'g2', group: '星城战队', label: '胜' },
      { id: 'g3', group: '星城战队', label: '平' },
      { id: 'g4', group: '星城战队', label: '胜' },
      { id: 'g5', group: '江畔队', label: '负' },
      { id: 'g6', group: '江畔队', label: '平' },
      { id: 'g7', group: '江畔队', label: '胜' },
      { id: 'g8', group: '江畔队', label: '负' },
    ],
  },
};
