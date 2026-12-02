import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 流程方法论族样例。 */
export const processFixtures: {
  BpmnFlow: DiagramData;
  UserJourney: DiagramData;
  ServiceBlueprint: DiagramData;
  SipocDiagram: DiagramData;
  RaciMatrix: DiagramData;
  ValueStreamMap: DiagramData;
  BracketMap: DiagramData;
  StoryBoard: DiagramData;
  IntegrationPlan: DiagramData;
  DecisionTable: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  BpmnFlow: {
    title: '合同审批流程',
    items: [
      { id: 'start', group: '申请人', label: '提交申请' },
      { id: 'fix', group: '申请人', label: '补充附件' },
      { id: 'check', group: '受理岗', label: '材料齐全?' },
      { id: 'accept', group: '受理岗', label: '受理登记' },
      { id: 'approve', group: '审批经理', label: '经理审批' },
      { id: 'end', group: '审批经理', label: '归档' },
    ],
  },
  UserJourney: {
    title: '办税服务用户旅程',
    items: [
      { id: 'u1', group: '知晓', label: '刷到办税提醒', description: '短信触达', value: 78 },
      { id: 'u2', group: '知晓', label: '查看政策解读', description: '图文说明', value: 72 },
      { id: 'u3', group: '办理', label: '登录单一窗口', description: '单点登录', value: 55 },
      { id: 'u4', group: '办理', label: '填写申报信息', description: '字段较多', value: 38 },
      { id: 'u5', group: '获取', label: '下载版式税单', description: '一键下载', value: 82 },
      { id: 'u6', group: '获取', label: '打印与归档', description: '批量打印', value: 66 },
    ],
  },
  ServiceBlueprint: {
    title: '税单下载服务蓝图',
    items: [
      { id: 'b1', group: '触点', value: 1, label: '短信通知' },
      { id: 'b2', group: '触点', value: 2, label: '门户入口' },
      { id: 'b3', group: '触点', value: 3, label: '下载完成页' },
      { id: 'b4', group: '服务行为', value: 1, label: '确认纳税人身份' },
      { id: 'b5', group: '服务行为', value: 2, label: '校验完税数据' },
      { id: 'b6', group: '服务行为', value: 3, label: '推送税单' },
      { id: 'b7', group: '系统支持', value: 2, label: '税务数据中台' },
      { id: 'b8', group: '系统支持', value: 3, label: '签章服务' },
    ],
  },
  SipocDiagram: {
    title: '税单打印 SIPOC',
    items: [
      { id: 's1', group: '供应商', value: 1, label: '完税数据接口' },
      { id: 's2', group: '输入', value: 1, label: '纳税人识别号' },
      { id: 's3', group: '输入', value: 2, label: '完税明细' },
      { id: 's4', group: '过程', value: 1, label: '生成版式税单' },
      { id: 's5', group: '过程', value: 2, label: '电子签章' },
      { id: 's6', group: '输出', value: 1, label: 'PDF 税单' },
      { id: 's7', group: '输出', value: 2, label: 'XBRL 数据' },
      { id: 's8', group: '客户', value: 1, label: '企业办税员' },
    ],
  },
  RaciMatrix: {
    title: '基线评审责任矩阵',
    items: [
      { id: 'r1', label: '价值边界定义', group: '业务负责人', description: 'A' },
      { id: 'r2', label: '价值边界定义', group: '架构师', description: 'R' },
      { id: 'r3', label: '价值边界定义', group: '开发', description: 'C' },
      { id: 'r4', label: '数据口径定稿', group: '业务负责人', description: 'R' },
      { id: 'r5', label: '数据口径定稿', group: '架构师', description: 'A' },
      { id: 'r6', label: '数据口径定稿', group: '测试', description: 'I' },
      { id: 'r7', label: '上线评审', group: '业务负责人', description: 'C' },
      { id: 'r8', label: '上线评审', group: '运维', description: 'R' },
      { id: 'r9', label: '上线评审', group: '架构师', description: 'A' },
    ],
  },
  ValueStreamMap: {
    title: '税单交付价值流',
    items: [
      { id: 'v1', label: '完税数据到达', group: '等待', value: 6 },
      { id: 'v2', label: '税单生成', group: '加工', value: 2 },
      { id: 'v3', label: '电子签章', group: '加工', value: 3 },
      { id: 'v4', label: '待签队列', group: '库存', value: 12 },
      { id: 'v5', label: '推送下载', group: '加工', value: 1 },
    ],
  },
  BracketMap: {
    title: '税单打印目标分解',
    items: [
      { id: 'g1', label: '一次办结' },
      { id: 'm1', label: '减少提交次数', parentId: 'g1' },
      { id: 'm2', label: '缩短等待', parentId: 'g1' },
      { id: 's1', label: '免重复录入', parentId: 'm1' },
      { id: 's2', label: '预填历史信息', parentId: 'm1' },
      { id: 's3', label: '签章异步化', parentId: 'm2' },
    ],
  },
  StoryBoard: {
    title: '税单下载短片分镜',
    items: [
      { id: 'st1', value: 1, label: '清晨的办税大厅', description: '空镜：排队的人潮' },
      { id: 'st2', value: 2, label: '手机上的一条提醒', description: '特写：短信界面' },
      { id: 'st3', value: 3, label: '一键下载', description: '屏幕：下载进度' },
      { id: 'st4', value: 4, label: '打印完成的税单', description: '特写：签章与二维码' },
    ],
  },
  IntegrationPlan: {
    title: '系统集成排期',
    items: [
      { id: 'i1', group: '单一窗口', value: 1, label: '接口联调' },
      { id: 'i2', group: '单一窗口', value: 2, label: '压测' },
      { id: 'i3', group: '电子税务局', value: 2, label: '数据推送' },
      { id: 'i4', group: '签章平台', value: 3, label: '签章对接' },
      { id: 'i5', group: '签章平台', value: 4, label: '灰度切换' },
      { id: 'i6', group: '税单平台', value: 4, label: '上线验收' },
    ],
  },
  DecisionTable: {
    title: '税单打印决策规则',
    items: [],
    tableData: {
      headers: ['完税状态', '签章结果', '单证类型', '处置'],
      rows: [
        ['已完税', '成功', '一般纳税人', '正常出件'],
        ['已完税', '成功', '小规模纳税人', '正常出件'],
        ['未完税', '—', '任意', '提示先完税'],
        ['已完税', '失败', '任意', '先出 PDF 并挂起'],
      ],
    },
  },
};
