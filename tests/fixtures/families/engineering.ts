import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 工程交付与运维族样例。 */
export const engineeringFixtures: {
  PipelineFlow: DiagramData;
  DeploymentTopology: DiagramData;
  IncidentTimeline: DiagramData;
  SloDashboard: DiagramData;
  ErrorBudget: DiagramData;
  CapacityPlan: DiagramData;
  ServiceMesh: DiagramData;
  EnvMatrix: DiagramData;
  ChangeHeatmap: DiagramData;
  DependencyDepth: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  PipelineFlow: {
    title: '发布流水线',
    items: [
      { id: 'p1', group: '构建', label: '单元测试', description: '2 分钟' },
      { id: 'p2', group: '构建', label: '打包镜像', description: '5 分钟' },
      { id: 'p3', group: '测试', label: '集成测试', description: '12 分钟' },
      { id: 'p4', group: '测试', label: '安全扫描' },
      { id: 'p5', group: '发布', label: '灰度发布', description: '10% 流量' },
      { id: 'p6', group: '发布', label: '全量发布' },
    ],
  },
  DeploymentTopology: {
    title: '生产部署拓扑',
    items: [],
    graphData: {
      nodes: [
        { id: 'gw', label: '网关', description: '限流 · 鉴权' },
        { id: 'order', label: '订单服务', description: '下单 · 履约' },
        { id: 'pay', label: '支付服务', description: '收单' },
        { id: 'db', label: '数据库', description: '主备集群' },
      ],
      edges: [
        { from: 'gw', to: 'order', label: 'HTTPS' },
        { from: 'gw', to: 'pay', label: 'HTTPS' },
        { from: 'order', to: 'db', label: 'JDBC' },
      ],
    },
  },
  IncidentTimeline: {
    title: '支付超时故障处置',
    items: [
      { id: 'i1', group: '发现', label: '告警触发', value: 0 },
      { id: 'i2', group: '发现', label: '值班确认', value: 8 },
      { id: 'i3', group: '定位', label: '连接池打满', value: 32 },
      { id: 'i4', group: '修复', label: '扩容实例', value: 58 },
      { id: 'i5', group: '修复', label: '恢复流量', value: 74 },
      { id: 'i6', group: '复盘', label: '改进项落地', value: 180 },
    ],
  },
  SloDashboard: {
    title: '核心服务 SLO',
    items: [
      { id: 's1', label: '下单可用性', value: 99.95, description: '目标 99.9%' },
      { id: 's2', label: '支付成功率', value: 99.7, description: '目标 99.5%' },
      { id: 's3', label: '税单生成时延', value: 96.2, description: '目标 95%' },
    ],
  },
  ErrorBudget: {
    title: '错误预算余量',
    items: [
      { id: 'e1', label: '网关', value: 82 },
      { id: 'e2', label: '订单服务', value: 64 },
      { id: 'e3', label: '支付服务', value: 18 },
      { id: 'e4', label: '消息中心', value: 45 },
    ],
  },
  CapacityPlan: {
    title: '资源容量规划',
    items: [
      { id: 'c1', label: '应用实例', value: 24, secondary: 40 },
      { id: 'c2', label: '数据库分片', value: 8, secondary: 12 },
      { id: 'c3', label: '存储 TB', value: 180, secondary: 300 },
      { id: 'c4', label: '出口带宽 Gbps', value: 6, secondary: 10 },
    ],
  },
  ServiceMesh: {
    title: '微服务调用拓扑',
    items: [],
    graphData: {
      nodes: [
        { id: 'gw', label: '网关' },
        { id: 'a', label: '认证' },
        { id: 'b', label: '订单' },
        { id: 'c', label: '库存' },
        { id: 'd', label: '结算' },
      ],
      edges: [
        { from: 'gw', to: 'a', label: 'gRPC' },
        { from: 'gw', to: 'b', label: 'gRPC' },
        { from: 'b', to: 'c', label: 'gRPC' },
        { from: 'b', to: 'd', label: 'gRPC' },
        { from: 'd', to: 'c', label: 'gRPC' },
      ],
    },
  },
  EnvMatrix: {
    title: '多环境版本分布',
    items: [
      { id: 'v1', group: '生产', label: '网关', value: 3 },
      { id: 'v2', group: '生产', label: '订单服务', value: 3 },
      { id: 'v3', group: '预发', label: '网关', value: 3 },
      { id: 'v4', group: '预发', label: '订单服务', value: 4 },
      { id: 'v5', group: '测试', label: '网关', value: 5 },
      { id: 'v6', group: '测试', label: '订单服务', value: 5 },
    ],
  },
  ChangeHeatmap: {
    title: '变更密度分布',
    items: [
      { id: 'h1', group: '网关', label: '周一', value: 3 },
      { id: 'h2', group: '网关', label: '周三', value: 6 },
      { id: 'h3', group: '订单服务', label: '周一', value: 1 },
      { id: 'h4', group: '订单服务', label: '周三', value: 2 },
      { id: 'h5', group: '支付服务', label: '周一', value: 4 },
      { id: 'h6', group: '支付服务', label: '周三', value: 8 },
    ],
  },
  DependencyDepth: {
    title: '组件依赖分层',
    items: [
      { id: 'd1', label: '接入层', value: 0 },
      { id: 'd2', label: '应用层', value: 1 },
      { id: 'd3', label: '领域层', value: 2 },
      { id: 'd4', label: '数据层', value: 3 },
    ],
  },
};
