import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** UML 与软件建模族样例。构造型写在 label 里，成员行写在 description 里。 */
export const umlFixtures: {
  ClassDiagram: DiagramData;
  ObjectDiagram: DiagramData;
  ComponentDiagram: DiagramData;
  DeploymentDiagram: DiagramData;
  PackageDiagram: DiagramData;
  ActivityDiagram: DiagramData;
  UseCaseDiagram: DiagramData;
  DataFlowDiagram: DiagramData;
  C4ContextDiagram: DiagramData;
  BlockDiagram: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  ClassDiagram: {
    title: '订单领域类图',
    items: [],
    graphData: {
      nodes: [
        { id: 'order', label: 'Order', description: 'id: string\ncreatedAt: Date\ntotal(): Money' },
        { id: 'item', label: 'OrderItem', description: 'skuId: string\nqty: number\nprice(): Money' },
        { id: 'customer', label: 'Customer', description: 'name: string\nvipLevel: int' },
        { id: 'money', label: 'Money', description: 'amount: decimal\ncurrency: string' },
      ],
      edges: [
        { from: 'customer', to: 'order', label: '下单' },
        { from: 'order', to: 'item', label: '包含' },
        { from: 'item', to: 'money', label: '依赖', },
        { from: 'order', to: 'money', label: '依赖' },
      ],
    },
  },
  ObjectDiagram: {
    title: '运行时对象快照',
    items: [],
    graphData: {
      nodes: [
        { id: 'o1', label: 'order: Order', description: 'id: "SO-1024"\nstate: "PAID"' },
        { id: 'i1', label: 'item1: OrderItem', description: 'sku: "SKU-8"\nqty: 2' },
        { id: 'c1', label: 'buyer: Customer', description: 'name: "陈晓"' },
      ],
      edges: [
        { from: 'c1', to: 'o1', label: 'buyer' },
        { from: 'o1', to: 'i1', label: 'items[0]' },
      ],
    },
  },
  ComponentDiagram: {
    title: '交易服务组件图',
    items: [],
    graphData: {
      nodes: [
        { id: 'gateway', label: 'API 网关', description: '鉴权 · 限流 · 路由' },
        { id: 'order', label: '订单服务', description: '下单 · 履约' },
        { id: 'pay', label: '支付服务', description: '收单 · 退款' },
        { id: 'notify', label: '消息中心', description: '站信 · 短信' },
      ],
      edges: [
        { from: 'gateway', to: 'order', label: '调用' },
        { from: 'gateway', to: 'pay', label: '调用' },
        { from: 'order', to: 'pay', label: '依赖' },
        { from: 'pay', to: 'notify', label: '事件' },
      ],
    },
  },
  DeploymentDiagram: {
    title: '生产环境部署图',
    items: [],
    graphData: {
      nodes: [
        { id: 'lb', label: '负载均衡', description: 'Nginx · TLS 终止' },
        { id: 'bj', label: '北京集群', description: '8 × 16C32G' },
        { id: 'gz', label: '广州集群', description: '4 × 16C32G' },
        { id: 'db', label: '数据库', description: 'GoldenDB 主备' },
      ],
      edges: [
        { from: 'lb', to: 'bj', label: 'HTTPS' },
        { from: 'lb', to: 'gz', label: 'HTTPS' },
        { from: 'bj', to: 'db', label: 'TCP 3306' },
        { from: 'gz', to: 'db', label: 'TCP 3306' },
      ],
    },
  },
  PackageDiagram: {
    title: '分层包结构',
    items: [],
    graphData: {
      nodes: [
        { id: 'ui', label: 'ui', description: '页面与组件' },
        { id: 'app', label: 'application', description: '用例编排' },
        { id: 'domain', label: 'domain', description: '领域模型' },
        { id: 'infra', label: 'infrastructure', description: '持久化与外部' },
      ],
      edges: [
        { from: 'ui', to: 'app' },
        { from: 'app', to: 'domain' },
        { from: 'infra', to: 'domain' },
      ],
    },
  },
  ActivityDiagram: {
    title: '退款审批流程',
    items: [],
    graphData: {
      nodes: [
        { id: 'start', label: '开始' },
        { id: 'submit', label: '提交退款申请' },
        { id: 'check', label: '金额超过 500 元?' },
        { id: 'manual', label: '人工审核' },
        { id: 'auto', label: '自动通过' },
        { id: 'refund', label: '原路退款' },
        { id: 'end', label: '结束' },
      ],
      edges: [
        { from: 'start', to: 'submit' },
        { from: 'submit', to: 'check' },
        { from: 'check', to: 'manual', label: '是' },
        { from: 'check', to: 'auto', label: '否' },
        { from: 'manual', to: 'refund' },
        { from: 'auto', to: 'refund' },
        { from: 'refund', to: 'end' },
      ],
    },
  },
  UseCaseDiagram: {
    title: '税单下载系统用例',
    items: [],
    graphData: {
      nodes: [
        { id: 'a1', label: '«actor» 企业办税员' },
        { id: 'a2', label: '«actor» 税务干部' },
        { id: 'u1', label: '下载版式税单' },
        { id: 'u2', label: '批量打印' },
        { id: 'u3', label: '验真扫码' },
      ],
      edges: [
        { from: 'a1', to: 'u1' },
        { from: 'a1', to: 'u2' },
        { from: 'a2', to: 'u3' },
        { from: 'u1', to: 'u2', label: '包含' },
      ],
    },
  },
  DataFlowDiagram: {
    title: '开票数据流',
    items: [],
    graphData: {
      nodes: [
        { id: 'e1', label: '«external» 电子税务局' },
        { id: 'p1', label: '税单生成' },
        { id: 'p2', label: '签章服务' },
        { id: 's1', label: '«store» 税单库' },
        { id: 'e2', label: '«external» 企业 ERP' },
      ],
      edges: [
        { from: 'e1', to: 'p1', label: '完税数据' },
        { from: 'p1', to: 's1', label: '落库' },
        { from: 'p1', to: 'p2', label: '送签' },
        { from: 'p2', to: 'e2', label: '已签' },
      ],
    },
  },
  C4ContextDiagram: {
    title: '税单平台系统上下文',
    items: [],
    graphData: {
      nodes: [
        { id: 'c', label: '«person» 企业办税员', description: '下载与打印税单' },
        { id: 's', label: '版式税单平台', description: '生成 · 签章 · 交付' },
        { id: 'tax', label: '«system» 电子税务局', description: '完税数据来源' },
        { id: 'erp', label: '«system» 企业 ERP', description: '税单消费方' },
      ],
      edges: [
        { from: 'c', to: 's', label: '下载 / 打印' },
        { from: 'tax', to: 's', label: '完税数据' },
        { from: 's', to: 'erp', label: 'PDF + XBRL' },
      ],
    },
  },
  BlockDiagram: {
    title: '采集链路框图',
    items: [],
    graphData: {
      nodes: [
        { id: 'src', label: '数据源', description: '业务库 / 日志' },
        { id: 'etl', label: '采集管道', description: 'CDC · 清洗' },
        { id: 'lake', label: '数据湖', description: '贴源层 · 明细层' },
        { id: 'srv', label: '查询服务', description: '聚合 · API' },
      ],
      edges: [
        { from: 'src', to: 'etl' },
        { from: 'etl', to: 'lake' },
        { from: 'lake', to: 'srv' },
      ],
    },
  },
};
