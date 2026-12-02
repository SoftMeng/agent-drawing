import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 社交与传播族样例。 */
export const socialFixtures: {
  CommunityGraph: DiagramData;
  CentralityRank: DiagramData;
  CascadeTree: DiagramData;
  InfluencePath: DiagramData;
  SentimentNetwork: DiagramData;
  FollowerGrowth: DiagramData;
  EngagementFunnel: DiagramData;
  ViralLoop: DiagramData;
  MentionStream: DiagramData;
  NetworkDensity: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  CommunityGraph: {
    title: '兴趣社群结构',
    items: [],
    graphData: {
      nodes: [
        { id: 'a1', label: '阿岚' },
        { id: 'a2', label: '小北' },
        { id: 'a3', label: '阿哲' },
        { id: 'b1', label: '老徐' },
        { id: 'b2', label: '大鹏' },
        { id: 'b3', label: '小葵' },
        { id: 'c1', label: '七七' },
        { id: 'c2', label: '半夏' },
      ],
      edges: [
        { from: 'a1', to: 'a2' },
        { from: 'a1', to: 'a3' },
        { from: 'a2', to: 'a3' },
        { from: 'b1', to: 'b2' },
        { from: 'b2', to: 'b3' },
        { from: 'b1', to: 'b3' },
        { from: 'c1', to: 'c2' },
        { from: 'a2', to: 'c1' },
      ],
    },
  },
  CentralityRank: {
    title: '社群影响力排名',
    items: [
      { id: 'r1', label: '@科技老徐', value: 96, description: '中心度 0.96' },
      { id: 'r2', label: '@数码小葵', value: 81, description: '中心度 0.81' },
      { id: 'r3', label: '@快评阿哲', value: 74, description: '中心度 0.74' },
      { id: 'r4', label: '@城市观察', value: 52, description: '中心度 0.52' },
      { id: 'r5', label: '@半夏说', value: 38, description: '中心度 0.38' },
    ],
  },
  CascadeTree: {
    title: '爆款内容传播链',
    items: [
      { id: 'o1', label: '官方首发', value: 0 },
      { id: 'o2', label: '科技大V', parentId: 'o1', value: 3200 },
      { id: 'o3', label: '地方账号', parentId: 'o1', value: 900 },
      { id: 'o4', label: '转发用户群', parentId: 'o2', value: 5100 },
      { id: 'o5', label: '垂直社区', parentId: 'o2', value: 1800 },
      { id: 'o6', label: '朋友圈扩散', parentId: 'o4', value: 2600 },
    ],
  },
  InfluencePath: {
    title: '活动影响路径',
    items: [],
    graphData: {
      nodes: [
        { id: 's', label: '种子投放' },
        { id: 'm1', label: 'KOL 转发' },
        { id: 'm2', label: '社群讨论' },
        { id: 'm3', label: '媒体报道' },
        { id: 't', label: '落地页访问' },
      ],
      edges: [
        { from: 's', to: 'm1', value: 90, label: '90' },
        { from: 's', to: 'm2', value: 42, label: '42' },
        { from: 'm1', to: 'm3', value: 35, label: '35' },
        { from: 'm1', to: 't', value: 60, label: '60' },
        { from: 'm2', to: 't', value: 28, label: '28' },
        { from: 'm3', to: 't', value: 55, label: '55' },
      ],
    },
  },
  SentimentNetwork: {
    title: '新品口碑传播网络',
    items: [],
    graphData: {
      nodes: [
        { id: 'p1', label: '官方账号', value: 80 },
        { id: 'p2', label: '测评博主', value: 65 },
        { id: 'n1', label: '投诉用户', value: -70 },
        { id: 'u1', label: '普通用户A', value: 40 },
        { id: 'u2', label: '普通用户B', value: -20 },
        { id: 'n2', label: '竞品水军', value: -85 },
      ],
      edges: [
        { from: 'p1', to: 'u1' },
        { from: 'p2', to: 'u1' },
        { from: 'n1', to: 'u2' },
        { from: 'n2', to: 'n1' },
        { from: 'u1', to: 'u2' },
      ],
    },
  },
  FollowerGrowth: {
    title: '季度粉丝增长',
    items: [
      { id: 'g1', label: '7 月', value: 12000, secondary: 820 },
      { id: 'g2', label: '8 月', value: 13400, secondary: 1400 },
      { id: 'g3', label: '9 月', value: 14900, secondary: 1500 },
      { id: 'g4', label: '10 月', value: 14720, secondary: -180 },
      { id: 'g5', label: '11 月', value: 16350, secondary: 1630 },
      { id: 'g6', label: '12 月', value: 18100, secondary: 1750 },
    ],
  },
  EngagementFunnel: {
    title: 'campaign 互动漏斗',
    items: [
      { id: 'f1', label: '曝光', value: 120000 },
      { id: 'f2', label: '点击', value: 18600 },
      { id: 'f3', label: '互动', value: 5200 },
      { id: 'f4', label: '留资', value: 1240 },
      { id: 'f5', label: '成交', value: 310 },
    ],
  },
  ViralLoop: {
    title: '邀请裂变循环',
    items: [
      { id: 'v1', label: '看到邀请', value: 60, description: '开屏与推送' },
      { id: 'v2', label: '注册', value: 45, description: '一键登录' },
      { id: 'v3', label: '完成首单', value: 30, description: '新人礼包' },
      { id: 'v4', label: '发起邀请', value: 20, description: '双向奖励' },
    ],
  },
  MentionStream: {
    title: '品牌提及热度',
    items: [
      { id: 'm1', group: '新品名', label: '周一', value: 120 },
      { id: 'm2', group: '新品名', label: '周二', value: 340 },
      { id: 'm3', group: '新品名', label: '周三', value: 520 },
      { id: 'm4', group: '新品名', label: '周四', value: 260 },
      { id: 'm5', group: '竞品名', label: '周一', value: 180 },
      { id: 'm6', group: '竞品名', label: '周二', value: 160 },
      { id: 'm7', group: '竞品名', label: '周三', value: 210 },
      { id: 'm8', group: '竞品名', label: '周四', value: 190 },
    ],
  },
  NetworkDensity: {
    title: '各部门协作密度',
    items: [
      { id: 'd1', label: '产品团队', value: 82, secondary: 12, duration: 55 },
      { id: 'd2', label: '研发团队', value: 64, secondary: 40, duration: 130 },
      { id: 'd3', label: '市场团队', value: 48, secondary: 18, duration: 42 },
      { id: 'd4', label: '跨部门项目组', value: 31, secondary: 26, duration: 30 },
    ],
  },
};
