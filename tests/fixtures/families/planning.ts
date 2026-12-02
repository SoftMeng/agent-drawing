import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 需求与规划族样例。 */
export const planningFixtures: {
  RequirementDiagram: DiagramData;
  PortfolioBoard: DiagramData;
  OkrChart: DiagramData;
  CapacityMatrix: DiagramData;
  NowNextLater: DiagramData;
  ImpactEffortGrid: DiagramData;
  RoadmapSwimlane: DiagramData;
  DependencyChain: DiagramData;
  MilestoneTracker: DiagramData;
  ScenarioTree: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  RequirementDiagram: {
    title: '会员体系需求拆解',
    items: [
      { id: 'e1', label: '会员体系改版', description: '季度级', value: 90 },
      { id: 's1', label: '等级规则引擎', parentId: 'e1', description: '5 档成长值', value: 80 },
      { id: 's2', label: '权益中心', parentId: 'e1', description: '券 + 专享价', value: 70 },
      { id: 's3', label: '会员报表', parentId: 'e1', description: '留存与转化', value: 40 },
      { id: 't1', label: '等级计算服务', parentId: 's1', value: 60 },
      { id: 't2', label: '权益发券接口', parentId: 's2', value: 30 },
    ],
  },
  PortfolioBoard: {
    title: 'Q4 项目组合',
    items: [
      { id: 'p1', group: '立项', label: '智能推荐一期', description: '算法组', value: 85 },
      { id: 'p2', group: '立项', label: '开放平台', description: '平台组', value: 60 },
      { id: 'p3', group: '进行中', label: '会员体系改版', description: '业务组', value: 72 },
      { id: 'p4', group: '进行中', label: '数据看板 2.0', description: '数据组', value: 44 },
      { id: 'p5', group: '已上线', label: '支付中台', description: '交易组', value: 92 },
    ],
  },
  OkrChart: {
    title: '本季度 OKR',
    items: [
      { id: 'o1', label: '提升用户活跃与留存' },
      { id: 'k1', label: '次日留存 ≥ 45%', parentId: 'o1', value: 78 },
      { id: 'k2', label: '周活跃提升 20%', parentId: 'o1', value: 52 },
      { id: 'o2', label: '构建增长基础设施' },
      { id: 'k3', label: '实验平台上线', parentId: 'o2', value: 90 },
      { id: 'k4', label: '埋点覆盖率 95%', parentId: 'o2', value: 35 },
    ],
  },
  CapacityMatrix: {
    title: '各团队迭代负载',
    items: [
      { id: 'c1', group: '平台组', label: '迭代 1', value: 85 },
      { id: 'c2', group: '平台组', label: '迭代 2', value: 110 },
      { id: 'c3', group: '平台组', label: '迭代 3', value: 70 },
      { id: 'c4', group: '业务组', label: '迭代 1', value: 95 },
      { id: 'c5', group: '业务组', label: '迭代 2', value: 60 },
      { id: 'c6', group: '业务组', label: '迭代 3', value: 88 },
      { id: 'c7', group: '数据组', label: '迭代 1', value: 50 },
      { id: 'c8', group: '数据组', label: '迭代 2', value: 120 },
      { id: 'c9', group: '数据组', label: '迭代 3', value: 45 },
    ],
  },
  NowNextLater: {
    title: '增长团队排期',
    items: [
      { id: 'n1', group: '现在', label: '落地页 A/B 实验', description: '本周' },
      { id: 'n2', group: '现在', label: '推送通道升级', description: '本周' },
      { id: 'n3', group: '下一步', label: '裂变活动框架', description: '下周起' },
      { id: 'n4', group: '以后', label: '增长模型中台', description: '下季度' },
    ],
  },
  ImpactEffortGrid: {
    title: '需求优先级评估',
    items: [
      { id: 'i1', label: '一键登录', value: 82, secondary: 25 },
      { id: 'i2', label: '性能优化', value: 74, secondary: 60 },
      { id: 'i3', label: '深色模式', value: 30, secondary: 45 },
      { id: 'i4', label: '自研报表引擎', value: 40, secondary: 88 },
      { id: 'i5', label: '分享卡片', value: 55, secondary: 15 },
    ],
  },
  RoadmapSwimlane: {
    title: '下半年产品路线图',
    items: [
      { id: 'r1', group: '客户端', label: '新版首页', description: 'Q3' },
      { id: 'r2', group: '客户端', label: '离线缓存', description: 'Q4' },
      { id: 'r3', group: '服务端', label: '服务网格改造', description: 'Q3' },
      { id: 'r4', group: '服务端', label: '多活容灾', description: 'Q4' },
      { id: 'r5', group: '数据', label: '实时数仓', description: 'Q3-Q4' },
    ],
  },
  DependencyChain: {
    title: '发版依赖链',
    items: [
      { id: 'd1', label: '配置中心升级' },
      { id: 'd2', label: '网关灰度能力', parentId: 'd1' },
      { id: 'd3', label: '服务发现切换', parentId: 'd1' },
      { id: 'd4', label: '全量发布', parentId: 'd2', description: '依赖灰度' },
    ],
  },
  MilestoneTracker: {
    title: '年度里程碑',
    items: [
      { id: 'm1', label: '架构评审', description: '3 月 · 达成' },
      { id: 'm2', label: '私有化交付', description: '6 月 · 达成' },
      { id: 'm3', label: '国际化上线', description: '9 月' },
      { id: 'm4', label: '百万用户', description: '12 月' },
    ],
  },
  ScenarioTree: {
    title: '定价策略推演',
    items: [
      { id: 'r0', label: '新定价' },
      { id: 'b1', label: '提价 20%', parentId: 'r0', description: '概率 40%' },
      { id: 'b2', label: '维持现价', parentId: 'r0', description: '概率 60%' },
      { id: 'l1', label: '高端用户留存', parentId: 'b1', value: 320 },
      { id: 'l2', label: '流失加剧', parentId: 'b1', value: -80 },
      { id: 'l3', label: '份额稳定', parentId: 'b2', value: 180 },
    ],
  },
};
