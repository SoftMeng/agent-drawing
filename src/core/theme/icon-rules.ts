/**
 * 语义 → 图标。程序自己认，调用方给的 `icon` 只是覆盖。
 * 认不出就不画图标，不影响出图。
 */
const RULES: [RegExp, string][] = [
  [/数据|库|存储|向量|缓存/, 'database'],
  [/服务|微服务|网关|后端|中台|平台/, 'server'],
  [/模型|推理|算法|智能|\bai\b/i, 'brain'],
  [/记忆|上下文|历史|会话|短期|长期/, 'history'],
  [/检索|搜索|查询|召回/, 'search'],
  [/解析|抽取|识别|感知|理解|语义/, 'scan-search'],
  [/规划|计划|决策|调度|策略|反思/, 'split'],
  [/执行|运行|编排|任务|动作/, 'workflow'],
  [/工具|调用|插件|扩展/, 'wrench'],
  [/代码|编程|开发|脚本|沙箱/, 'code'],
  [/命令行|终端|shell|\bcli\b/i, 'terminal'],
  [/触发|回调|钩子|webhook/i, 'webhook'],
  [/计算器|算力|计算/, 'calculator'],
  [/监控|可观测|追踪|日志|审计|告警/, 'activity'],
  [/安全|权限|认证|加密|密钥|合规/, 'shield'],
  [/配置|设置|参数|开关/, 'settings'],
  [/部署|发布|上线|交付|发布/, 'rocket'],
  [/容器|镜像|集群/, 'container'],
  [/网络|连接|拓扑|链路/, 'network'],
  [/消息|对话|沟通|通知|回复|交互/, 'message-circle'],
  [/用户|客户|成员|终端|接入/, 'user'],
  [/接口|接入|连接器/, 'plug'],
  [/文档|文件|报告|知识|笔记/, 'file-text'],
  [/云|基础设施|存储桶/, 'cloud'],
  [/测试|质量|验证|评测/, 'flask-conical'],
  [/流程|步骤|阶段|链路/, 'list-tree'],
  [/产品|需求|目标/, 'target'],
  [/增长|营销|推广|转化/, 'trending-up'],
  [/邮件|通知|推送/, 'mail'],
  [/代码仓库|版本|分支/, 'git-branch'],
  [/图谱|知识图谱|关系图/, 'workflow'],
  [/看板|面板|仪表/, 'layout-grid'],
];

/** 按标签语义推断图标名；认不出返回 undefined。 */
export function inferIcon(label: string | undefined): string | undefined {
  if (!label) return undefined;
  for (const [pattern, icon] of RULES) {
    if (pattern.test(label)) return icon;
  }
  return undefined;
}
