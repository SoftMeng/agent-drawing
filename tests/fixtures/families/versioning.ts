import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 版本与代码族样例。 */
export const versioningFixtures: {
  GitGraph: DiagramData;
  ReleaseTrain: DiagramData;
  FeatureFlags: DiagramData;
  ChangelogTimeline: DiagramData;
  CodeCoverage: DiagramData;
  ApiDependency: DiagramData;
  TechDebtMap: DiagramData;
  MigrationPlan: DiagramData;
  PerfBudget: DiagramData;
  TestPyramid: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  GitGraph: {
    title: '主干与特性分支',
    items: [],
    graphData: {
      nodes: [
        { id: 'c1', label: 'init 税单模板引擎', description: 'main' },
        { id: 'c2', label: 'feat 版式模板配置', description: 'feature/tax' },
        { id: 'c3', label: 'feat 批量打印入口', description: 'feature/print' },
        { id: 'c4', label: 'merge 版式模板配置', description: 'main' },
        { id: 'c5', label: 'merge 批量打印入口', description: 'main' },
      ],
      edges: [
        { from: 'c1', to: 'c2' },
        { from: 'c1', to: 'c3' },
        { from: 'c2', to: 'c4' },
        { from: 'c3', to: 'c5' },
        { from: 'c4', to: 'c5' },
      ],
    },
  },
  ReleaseTrain: {
    title: '双周发布列车',
    items: [
      { id: 't1', group: '2024-06 车', label: '税单模板' },
      { id: 't2', group: '2024-06 车', label: '签章接口' },
      { id: 't3', group: '2024-07 车', label: '批量打印' },
    ],
  },
  FeatureFlags: {
    title: '特性开关状态',
    items: [
      { id: 'f1', label: '新版税单下载', description: '灰度 20%', value: 0.5 },
      { id: 'f2', label: '批量打印入口', description: '全量', value: 1 },
      { id: 'f3', label: '旧版 XBRL', description: '待下线', value: 0 },
      { id: 'f4', label: '双中心切换', description: '预发验证', value: 0.5 },
    ],
  },
  ChangelogTimeline: {
    title: '版本变更记录',
    items: [
      { id: 'l1', group: 'v2.1', label: '新增批量打印' },
      { id: 'l2', group: 'v2.1', label: '优化税单生成时延' },
      { id: 'l3', group: 'v2.0', label: '支持版式模板配置' },
      { id: 'l4', group: 'v2.0', label: 'XBRL 推送改造' },
    ],
  },
  CodeCoverage: {
    title: '核心模块覆盖率',
    items: [
      { id: 'c1', group: 'core', label: '订单', value: 86 },
      { id: 'c2', group: 'core', label: '支付', value: 72 },
      { id: 'c3', group: 'web', label: '订单', value: 54 },
      { id: 'c4', group: 'web', label: '支付', value: 41 },
      { id: 'c5', group: 'data', label: '订单', value: 93 },
      { id: 'c6', group: 'data', label: '支付', value: 88 },
    ],
  },
  ApiDependency: {
    title: '服务接口调用',
    items: [
      { id: 'a1', label: '订单服务', group: '用户中心', value: 12 },
      { id: 'a2', label: '订单服务', group: '支付中心', value: 8 },
      { id: 'a3', label: '报表服务', group: '订单服务', value: 5 },
      { id: 'a4', label: '报表服务', group: '用户中心', value: 3 },
    ],
  },
  TechDebtMap: {
    title: '技术债分布',
    items: [
      { id: 'd1', group: '核心域', label: '遗留单点', value: 120, secondary: 5 },
      { id: 'd2', group: '核心域', label: '旧式 DAO', value: 60, secondary: 3 },
      { id: 'd3', group: '核心域', label: '同步阻塞调用', value: 40, secondary: 2 },
      { id: 'd4', group: '接入层', label: '硬编码配置', value: 30, secondary: 2 },
      { id: 'd5', group: '接入层', label: '日志缺失', value: 12, secondary: 1 },
      { id: 'd6', group: '数据层', label: '索引缺失', value: 80, secondary: 4 },
    ],
  },
  MigrationPlan: {
    title: '双中心迁移路线',
    items: [
      { id: 'm1', group: '一期：评估', label: '存量盘点' },
      { id: 'm2', group: '一期：评估', label: '容量测算' },
      { id: 'm3', group: '二期：改造', label: '应用双活改造' },
      { id: 'm4', group: '二期：改造', label: '数据分片' },
      { id: 'm5', group: '三期：切换', label: '灰度切流' },
    ],
  },
  PerfBudget: {
    title: '核心接口耗时预算',
    items: [
      { id: 'p1', label: '税单生成', value: 820, secondary: 1000 },
      { id: 'p2', label: '电子签章', value: 640, secondary: 500 },
      { id: 'p3', label: '批量下载', value: 1200, secondary: 1500 },
      { id: 'p4', label: '验真查询', value: 180, secondary: 300 },
    ],
  },
  TestPyramid: {
    title: '自动化用例分布',
    items: [
      { id: 'u1', group: '单元测试', label: '单测' },
      { id: 'u2', group: '单元测试', label: '单测' },
      { id: 'u3', group: '单元测试', label: '单测' },
      { id: 'u4', group: '集成测试', label: '集成' },
      { id: 'u5', group: '集成测试', label: '集成' },
      { id: 'u6', group: '端到端测试', label: 'E2E' },
    ],
  },
};
