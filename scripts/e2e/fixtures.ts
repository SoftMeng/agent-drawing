import type { DiagramData } from '../../src/core/types.js';
import type { DiagramType } from '../../src/core/charts/registry.js';

export interface Fixture {
  file: string;
  data: DiagramData;
}

export const TYPE_FIXTURES: Record<DiagramType, Fixture> = {
  Process: {
    file: 'process.json',
    data: {
      title: '产品开发生命周期',
      items: [
        { id: 'a', label: '构思', description: '梳理核心场景' },
        { id: 'b', label: '设计', description: '产出交互原型' },
        { id: 'c', label: '开发', description: '编写核心代码' },
        { id: 'd', label: '测试', description: 'QA 与缺陷修复' },
        { id: 'e', label: '部署', description: '灰度发布上线' },
      ],
    },
  },
  Cycle: {
    file: 'cycle.json',
    data: {
      title: '持续迭代闭环',
      items: [
        { id: 'a', label: '计划' },
        { id: 'b', label: '构建' },
        { id: 'c', label: '测试' },
        { id: 'd', label: '发布' },
        { id: 'e', label: '回顾' },
      ],
    },
  },
  Pyramid: {
    file: 'pyramid.json',
    data: {
      title: '用户价值金字塔',
      items: [
        { id: 'a', label: '品牌心智', description: '成为首选' },
        { id: 'b', label: '核心功能', description: '解决关键问题' },
        { id: 'c', label: '易用体验', description: '低门槛上手' },
        { id: 'd', label: '基础能力', description: '稳定可用' },
      ],
    },
  },
  Timeline: {
    file: 'timeline.json',
    data: {
      title: '2026 路线图',
      items: [
        { id: 'a', label: 'Q1', description: '基础平台上线' },
        { id: 'b', label: 'Q2', description: '核心功能交付' },
        { id: 'c', label: 'Q3', description: '生态伙伴接入' },
        { id: 'd', label: 'Q4', description: '规模化增长' },
      ],
    },
  },
  Table: {
    file: 'table.json',
    data: {
      title: '方案对比',
      items: [],
      tableData: {
        headers: ['维度', '方案 A', '方案 B'],
        rows: [
          ['性能', '优秀', '一般'],
          ['成本', '较高', '较低'],
          ['落地周期', '6 周', '3 周'],
        ],
      },
    },
  },
  Bar: {
    file: 'bar.json',
    data: {
      title: '季度营收（万元）',
      items: [
        { id: 'a', label: 'Q1', value: 128 },
        { id: 'b', label: 'Q2', value: 214 },
        { id: 'c', label: 'Q3', value: 302 },
        { id: 'd', label: 'Q4', value: 276 },
      ],
    },
  },
  Line: {
    file: 'line.json',
    data: {
      title: '月度活跃用户（千）',
      items: [
        { id: 'm1', label: '1月', value: 128 },
        { id: 'm2', label: '2月', value: 164 },
        { id: 'm3', label: '3月', value: 151 },
        { id: 'm4', label: '4月', value: 218 },
        { id: 'm5', label: '5月', value: 246 },
        { id: 'm6', label: '6月', value: 293 },
      ],
    },
  },
  Area: {
    file: 'area.json',
    data: {
      title: '月度活跃用户（千）',
      items: [
        { id: 'm1', label: '1月', value: 128 },
        { id: 'm2', label: '2月', value: 164 },
        { id: 'm3', label: '3月', value: 151 },
        { id: 'm4', label: '4月', value: 218 },
        { id: 'm5', label: '5月', value: 246 },
        { id: 'm6', label: '6月', value: 293 },
      ],
    },
  },
  Scatter: {
    file: 'scatter.json',
    data: {
      title: '投放与转化',
      items: [
        { id: 's1', label: 'A', value: 12 },
        { id: 's2', label: 'B', value: 28 },
        { id: 's3', label: 'C', value: 19 },
        { id: 's4', label: 'D', value: 41 },
        { id: 's5', label: 'E', value: 33 },
      ],
    },
  },
  Bubble: {
    file: 'bubble.json',
    data: {
      title: '渠道体量',
      items: [
        { id: 'b1', label: '搜索', value: 320 },
        { id: 'b2', label: '信息流', value: 780 },
        { id: 'b3', label: '社群', value: 140 },
        { id: 'b4', label: '短视频', value: 560 },
      ],
    },
  },
  Lollipop: {
    file: 'lollipop.json',
    data: {
      title: '满意度评分',
      items: [
        { id: 'l1', label: '交付', value: 86 },
        { id: 'l2', label: '支持', value: 74 },
        { id: 'l3', label: '价格', value: 68 },
        { id: 'l4', label: '易用', value: 91 },
      ],
    },
  },
  GroupedBar: {
    file: 'grouped-bar.json',
    data: {
      title: '各渠道季度营收（万元）',
      items: [
        { id: 'g1', label: '线上', group: 'Q1', value: 128 },
        { id: 'g2', label: '门店', group: 'Q1', value: 86 },
        { id: 'g3', label: '线上', group: 'Q2', value: 152 },
        { id: 'g4', label: '门店', group: 'Q2', value: 94 },
        { id: 'g5', label: '线上', group: 'Q3', value: 176 },
        { id: 'g6', label: '门店', group: 'Q3', value: 103 },
      ],
    },
  },
  StackedBar: {
    file: 'stacked-bar.json',
    data: {
      title: '收入构成（万元）',
      items: [
        { id: 's1', label: '订阅', group: 'Q1', value: 128 },
        { id: 's2', label: '增值', group: 'Q1', value: 46 },
        { id: 's3', label: '订阅', group: 'Q2', value: 152 },
        { id: 's4', label: '增值', group: 'Q2', value: 58 },
        { id: 's5', label: '订阅', group: 'Q3', value: 176 },
        { id: 's6', label: '增值', group: 'Q3', value: 71 },
      ],
    },
  },
  Waterfall: {
    file: 'waterfall.json',
    data: {
      title: '利润构成（万元）',
      items: [
        { id: 'w1', label: '营收', value: 320 },
        { id: 'w2', label: '成本', value: -140 },
        { id: 'w3', label: '费用', value: -62 },
        { id: 'w4', label: '其他', value: 18 },
      ],
    },
  },
  Histogram: {
    file: 'histogram.json',
    data: {
      title: '订单金额分布',
      items: [
        { id: 'h1', label: '订单', value: 23 },
        { id: 'h2', label: '订单', value: 41 },
        { id: 'h3', label: '订单', value: 58 },
        { id: 'h4', label: '订单', value: 72 },
        { id: 'h5', label: '订单', value: 96 },
        { id: 'h6', label: '订单', value: 118 },
      ],
    },
  },
  BoxPlot: {
    file: 'box-plot.json',
    data: {
      title: '各版本交付时长（天）',
      items: [
        { id: 'x1', label: '交付', group: 'v1.0', value: 12 },
        { id: 'x2', label: '交付', group: 'v1.0', value: 15 },
        { id: 'x3', label: '交付', group: 'v1.0', value: 19 },
        { id: 'x4', label: '交付', group: 'v1.0', value: 24 },
        { id: 'x5', label: '交付', group: 'v2.0', value: 8 },
        { id: 'x6', label: '交付', group: 'v2.0', value: 9 },
        { id: 'x7', label: '交付', group: 'v2.0', value: 11 },
        { id: 'x8', label: '交付', group: 'v2.0', value: 13 },
      ],
    },
  },
  Radar: {
    file: 'radar.json',
    data: {
      title: '平台能力画像',
      items: [
        { id: 'r1', label: '性能', value: 82 },
        { id: 'r2', label: '稳定性', value: 91 },
        { id: 'r3', label: '易用性', value: 74 },
        { id: 'r4', label: '扩展性', value: 66 },
        { id: 'r5', label: '生态', value: 78 },
      ],
    },
  },
  Funnel: {
    file: 'funnel.json',
    data: {
      title: '注册转化',
      items: [
        { id: 'f1', label: '访问', value: 10000 },
        { id: 'f2', label: '注册', value: 3200 },
        { id: 'f3', label: '激活', value: 1480 },
        { id: 'f4', label: '付费', value: 420 },
      ],
    },
  },
  Heatmap: {
    file: 'heatmap.json',
    data: {
      title: '各环节活跃度',
      items: [
        { id: 'q1', label: '周一', group: '上午', value: 32 },
        { id: 'q2', label: '周二', group: '上午', value: 48 },
        { id: 'q3', label: '周三', group: '上午', value: 56 },
        { id: 'q4', label: '周一', group: '下午', value: 41 },
        { id: 'q5', label: '周二', group: '下午', value: 62 },
        { id: 'q6', label: '周三', group: '下午', value: 74 },
      ],
    },
  },
  Pareto: {
    file: 'pareto.json',
    data: {
      title: '故障原因分布',
      items: [
        { id: 'p1', label: '内存泄漏', value: 42 },
        { id: 'p2', label: '配置错误', value: 26 },
        { id: 'p3', label: '依赖超时', value: 14 },
        { id: 'p4', label: '流量激增', value: 9 },
        { id: 'p5', label: '其他', value: 5 },
      ],
    },
  },
  StepLine: {
    file: 'step-line.json',
    data: {
      title: '累计部署次数',
      items: [
        { id: 'st1', label: '1月', value: 12 },
        { id: 'st2', label: '2月', value: 18 },
        { id: 'st3', label: '3月', value: 18 },
        { id: 'st4', label: '4月', value: 27 },
        { id: 'st5', label: '5月', value: 34 },
      ],
    },
  },
  Gauge: {
    file: 'gauge.json',
    data: {
      title: '季度目标完成度',
      items: [{ id: 'g1', label: '已完成', value: 78 }],
    },
  },
  SlopeChart: {
    file: 'slope-chart.json',
    data: {
      title: '渠道排名变化',
      items: [
        { id: 's1', label: '上半年', group: '搜索', value: 62 },
        { id: 's2', label: '下半年', group: '搜索', value: 48 },
        { id: 's3', label: '上半年', group: '信息流', value: 41 },
        { id: 's4', label: '下半年', group: '信息流', value: 67 },
        { id: 's5', label: '上半年', group: '社群', value: 28 },
        { id: 's6', label: '下半年', group: '社群', value: 31 },
      ],
    },
  },
  Pie: {
    file: 'pie.json',
    data: {
      title: '流量来源占比',
      items: [
        { id: 'p1', label: '自然搜索', value: 42 },
        { id: 'p2', label: '付费广告', value: 26 },
        { id: 'p3', label: '社交媒体', value: 18 },
        { id: 'p4', label: '直接访问', value: 14 },
      ],
    },
  },
  Donut: {
    file: 'donut.json',
    data: {
      title: '订单构成',
      items: [
        { id: 'd1', label: '订阅', value: 128 },
        { id: 'd2', label: '增值服务', value: 46 },
        { id: 'd3', label: '广告', value: 22 },
      ],
    },
  },
  Rose: {
    file: 'rose.json',
    data: {
      title: '各业务线规模',
      items: [
        { id: 'r1', label: '云服务', value: 96 },
        { id: 'r2', label: '数据服务', value: 54 },
        { id: 'r3', label: '安全服务', value: 32 },
        { id: 'r4', label: '咨询', value: 14 },
      ],
    },
  },
  Wheel: {
    file: 'wheel.json',
    data: {
      title: '核心能力',
      items: [
        { id: 'w1', label: '接入', value: 30 },
        { id: 'w2', label: '推理', value: 26 },
        { id: 'w3', label: '工具', value: 22 },
        { id: 'w4', label: '记忆', value: 12 },
        { id: 'w5', label: '评估', value: 10 },
      ],
    },
  },
  Flower: {
    file: 'flower.json',
    data: {
      title: '增长引擎',
      items: [
        { id: 'fl1', label: '内容', value: 88 },
        { id: 'fl2', label: '渠道', value: 64 },
        { id: 'fl3', label: '口碑', value: 42 },
        { id: 'fl4', label: '合作', value: 26 },
      ],
    },
  },
  Fan: {
    file: 'fan.json',
    data: {
      title: '核心能力拆解',
      items: [
        { id: 'a', label: '数据接入', description: '统一采集通道' },
        { id: 'b', label: '模型推理', description: '低延迟推理' },
        { id: 'c', label: '效果评估', description: '离线在线双轨' },
        { id: 'd', label: '成本控制', description: '多级缓存降本' },
        { id: 'e', label: '安全合规', description: '端到端加密' },
      ],
    },
  },
  Universal: {
    file: 'universal.json',
    data: {
      title: '订单处理流程',
      items: [],
      graphData: {
        nodes: [
          { id: 'n1', label: '用户下单', type: 'start' },
          { id: 'n2', label: '库存校验' },
          { id: 'n3', label: '库存充足?', type: 'decision' },
          { id: 'n4', label: '扣减库存' },
          { id: 'n5', label: '支付网关', type: 'process' },
          { id: 'n6', label: '订单完成', type: 'end' },
          { id: 'n7', label: '通知补货' },
        ],
        edges: [
          { from: 'n1', to: 'n2' },
          { from: 'n2', to: 'n3' },
          { from: 'n3', to: 'n4', label: '是' },
          { from: 'n3', to: 'n7', label: '否' },
          { from: 'n4', to: 'n5' },
          { from: 'n5', to: 'n6' },
        ],
      },
    },
  },
  Architecture: {
    file: 'architecture.json',
    data: {
      title: 'AI Agent 系统架构',
      items: [],
      archData: {
        zones: [
          {
            id: 'z1',
            label: '用户 / 外部系统',
            groups: [
              {
                id: 'g1',
                label: '',
                items: [
                  { id: 'u1', label: '用户', description: '发起需求' },
                  { id: 'u2', label: '对话界面', description: 'Web / App' },
                  { id: 'u3', label: '命令行 / API' },
                  { id: 'u4', label: 'Webhook 触发' },
                ],
              },
            ],
          },
          {
            id: 'z2',
            label: 'AI Agent 核心',
            groups: [
              {
                id: 'g2',
                label: '感知与理解',
                items: [
                  { id: 'p1', label: '输入解析' },
                  { id: 'p2', label: '意图识别' },
                  { id: 'p3', label: '上下文理解' },
                  { id: 'p4', label: '信息抽取' },
                ],
              },
              {
                id: 'g3',
                label: '决策与规划',
                items: [
                  { id: 'd1', label: '目标理解' },
                  { id: 'd2', label: '任务分解' },
                  { id: 'd3', label: '计划生成' },
                  { id: 'd4', label: '自我反思' },
                ],
              },
              {
                id: 'g4',
                label: '行动执行',
                items: [
                  { id: 'a1', label: '工具调用' },
                  { id: 'a2', label: '代码执行' },
                  { id: 'a3', label: '检索查询' },
                  { id: 'a4', label: '生成回复' },
                ],
              },
              {
                id: 'g5',
                label: '记忆系统',
                items: [
                  { id: 'm1', label: '短期记忆' },
                  { id: 'm2', label: '长期记忆' },
                  { id: 'm3', label: '知识库' },
                  { id: 'm4', label: '经验记忆' },
                ],
              },
            ],
          },
          {
            id: 'z3',
            label: '外部工具与服务',
            groups: [
              {
                id: 'g6',
                label: '',
                items: [
                  { id: 't1', label: '计算器' },
                  { id: 't2', label: '文件读写' },
                  { id: 't3', label: '搜索引擎' },
                  { id: 't4', label: '代码沙箱' },
                ],
              },
            ],
          },
        ],
        bands: [
          {
            id: 'b1',
            label: '基础设施',
            items: [
              { id: 'i1', label: '模型服务' },
              { id: 'i2', label: '向量数据库' },
              { id: 'i3', label: '可观测性' },
            ],
          },
        ],
        edges: [
          { from: 'u2', to: 'p1', label: '输入' },
          { from: 'p4', to: 'd1' },
          { from: 'd3', to: 'a3' },
          { from: 'a1', to: 't1' },
          { from: 'a4', to: 'u4', label: '输出' },
        ],
      },
    },
  },
  OrgChart: {
    file: 'org-chart.json',
    data: {
      title: '组织架构',
      items: [
        { id: 'ceo', label: '首席执行官', description: '战略与组织' },
        { id: 'cto', label: '技术负责人', parentId: 'ceo' },
        { id: 'cfo', label: '财务负责人', parentId: 'ceo' },
        { id: 'platform', label: '平台研发', parentId: 'cto' },
        { id: 'ai', label: 'AI 研发', parentId: 'cto' },
        { id: 'hr', label: '人力资源', parentId: 'cfo' },
        { id: 'fin', label: '财务核算', parentId: 'cfo' },
      ],
    },
  },
  Treemap: {
    file: 'treemap.json',
    data: {
      title: '研发投入构成',
      items: [
        { id: 'eng', label: '研发', value: 60 },
        { id: 'platform', label: '平台', parentId: 'eng', value: 30 },
        { id: 'ai', label: '算法', parentId: 'eng', value: 30 },
        { id: 'ops', label: '运维', parentId: 'eng', value: 40 },
        { id: 'product', label: '产品', value: 25 },
        { id: 'design', label: '设计', parentId: 'product', value: 15 },
        { id: 'pm', label: '产品经理', parentId: 'product', value: 10 },
        { id: 'market', label: '市场', value: 15 },
      ],
    },
  },
  Sunburst: {
    file: 'sunburst.json',
    data: {
      title: '知识体系分布',
      items: [
        { id: 'tech', label: '技术' },
        { id: 'lang', label: '编程语言', parentId: 'tech' },
        { id: 'ts', label: 'TypeScript', parentId: 'lang' },
        { id: 'rust', label: 'Rust', parentId: 'lang' },
        { id: 'arch', label: '架构', parentId: 'tech' },
        { id: 'design', label: '架构设计', parentId: 'arch' },
        { id: 'biz', label: '业务' },
        { id: 'growth', label: '增长', parentId: 'biz' },
        { id: 'product', label: '产品', parentId: 'biz' },
      ],
    },
  },
  TreeHorizontal: {
    file: 'tree-horizontal.json',
    data: {
      title: '产品能力拆解',
      items: [
        { id: 'core', label: '核心能力' },
        { id: 'onboard', label: '快速上手', parentId: 'core' },
        { id: 'template', label: '模板市场', parentId: 'core' },
        { id: 'collab', label: '多人协作', parentId: 'core' },
        { id: 'review', label: '代码评审', parentId: 'collab' },
        { id: 'branch', label: '分支管理', parentId: 'collab' },
        { id: 'audit', label: '操作审计', parentId: 'collab' },
      ],
    },
  },
  MindMap: {
    file: 'mind-map.json',
    data: {
      title: '新品上市思路',
      items: [
        { id: 'launch', label: '新品上市' },
        { id: 'position', label: '定位', parentId: 'launch' },
        { id: 'audience', label: '目标人群', parentId: 'launch' },
        { id: 'channel', label: '渠道', parentId: 'launch' },
        { id: 'price', label: '定价', parentId: 'launch' },
        { id: 'young', label: '年轻用户', parentId: 'audience' },
        { id: 'pro', label: '专业用户', parentId: 'audience' },
        { id: 'online', label: '线上', parentId: 'channel' },
        { id: 'offline', label: '线下', parentId: 'channel' },
      ],
    },
  },
  Dendrogram: {
    file: 'dendrogram.json',
    data: {
      title: '客户分群谱系',
      items: [
        { id: 'all', label: '全部客户' },
        { id: 'b2b', label: '企业客户', parentId: 'all' },
        { id: 'b2c', label: '个人客户', parentId: 'all' },
        { id: 'large', label: '大型企业', parentId: 'b2b' },
        { id: 'small', label: '中小企业', parentId: 'b2b' },
        { id: 'vip', label: '高净值', parentId: 'b2c' },
        { id: 'normal', label: '普通', parentId: 'b2c' },
      ],
    },
  },
  Icicle: {
    file: 'icicle.json',
    data: {
      title: '成本结构分解',
      items: [
        { id: 'cost', label: '总成本', value: 100 },
        { id: 'rd', label: '研发', parentId: 'cost', value: 45 },
        { id: 'sales', label: '销售', parentId: 'cost', value: 30 },
        { id: 'ops', label: '运营', parentId: 'cost', value: 25 },
        { id: 'salary', label: '人力', parentId: 'rd', value: 28 },
        { id: 'tool', label: '工具', parentId: 'rd', value: 17 },
        { id: 'ad', label: '广告', parentId: 'sales', value: 18 },
        { id: 'agent', label: '渠道', parentId: 'sales', value: 12 },
        { id: 'host', label: '托管', parentId: 'ops', value: 15 },
        { id: 'other', label: '其他', parentId: 'ops', value: 10 },
      ],
    },
  },
  BubbleHierarchy: {
    file: 'bubble-hierarchy.json',
    data: {
      title: '业务盘子构成',
      items: [
        { id: 'biz', label: '业务盘子', value: 100 },
        { id: 'core', label: '核心业务', parentId: 'biz', value: 60 },
        { id: 'growth', label: '增长业务', parentId: 'biz', value: 40 },
        { id: 'cloud', label: '云服务', parentId: 'core', value: 34 },
        { id: 'data', label: '数据服务', parentId: 'core', value: 26 },
        { id: 'saas', label: 'SaaS 订阅', parentId: 'growth', value: 22 },
        { id: 'market', label: '市场服务', parentId: 'growth', value: 18 },
      ],
    },
  },
  Kanban: {
    file: 'kanban.json',
    data: {
      title: '迭代看板',
      items: [
        { id: 'a', label: '梳理需求', group: '待办' },
        { id: 'b', label: '补充用例', group: '待办' },
        { id: 'c', label: '接口联调', group: '进行中' },
        { id: 'd', label: '回归测试', group: '已完成' },
        { id: 'e', label: '发布上线', group: '已完成' },
      ],
    },
  },
  Swimlane: {
    file: 'swimlane.json',
    data: {
      title: '报销审批流程',
      items: [
        { id: 'a', label: '提交申请', group: '员工' },
        { id: 'b', label: '主管审批', group: '主管' },
        { id: 'c', label: '财务复核', group: '财务' },
        { id: 'd', label: '出纳付款', group: '财务' },
        { id: 'e', label: '归档', group: '员工' },
      ],
    },
  },
  Swot: {
    file: 'swot.json',
    data: {
      title: '产品 SWOT 分析',
      items: [
        { id: 's1', label: '上线快', group: '优势' },
        { id: 's2', label: '体验轻', group: '优势' },
        { id: 'w1', label: '生态少', group: '劣势' },
        { id: 'o1', label: 'AI 需求旺', group: '机会' },
        { id: 't1', label: '大厂入场', group: '威胁' },
        { id: 't2', label: '获客成本高', group: '威胁' },
      ],
    },
  },
  ArcDiagram: {
    file: 'arc-diagram.json',
    data: {
      title: '用户兴趣关联',
      items: [],
      graphData: {
        nodes: [
          { id: 'a', label: '户外' },
          { id: 'b', label: '摄影' },
          { id: 'c', label: '露营' },
          { id: 'd', label: '徒步' },
        ],
        edges: [
          { from: 'a', to: 'b' },
          { from: 'a', to: 'c' },
          { from: 'b', to: 'd' },
          { from: 'c', to: 'd' },
          { from: 'd', to: 'a' },
        ],
      },
    },
  },
  SequenceDiagram: {
    file: 'sequence-diagram.json',
    data: {
      title: '下单时序',
      items: [],
      graphData: {
        nodes: [
          { id: 'u', label: '用户' },
          { id: 's', label: '商城' },
          { id: 'p', label: '支付' },
          { id: 'w', label: '仓库' },
        ],
        edges: [
          { from: 'u', to: 's', label: '提交订单' },
          { from: 's', to: 'p', label: '发起支付' },
          { from: 'p', to: 's', label: '支付结果' },
          { from: 's', to: 'w', label: '扣减库存' },
          { from: 'w', to: 'u', label: '发货通知' },
        ],
      },
    },
  },
  Sankey: {
    file: 'sankey.json',
    data: {
      title: '用户流量去向',
      items: [],
      graphData: {
        nodes: [
          { id: 'visit', label: '访问', value: 100 },
          { id: 'trial', label: '试用', value: 60 },
          { id: 'pay', label: '付费', value: 25 },
          { id: 'churn', label: '流失', value: 40 },
          { id: 'invite', label: '邀请', value: 12 },
        ],
        edges: [
          { from: 'visit', to: 'trial', value: 60 },
          { from: 'visit', to: 'churn', value: 40 },
          { from: 'trial', to: 'pay', value: 25 },
          { from: 'trial', to: 'churn', value: 15 },
          { from: 'trial', to: 'invite', value: 12 },
          { from: 'pay', to: 'invite', value: 8 },
        ],
      },
    },
  },
  Violin: {
    file: 'violin.json',
    data: {
      title: '各版本性能分布',
      items: [
        { id: 'a1', label: 'v1.0', group: 'v1.0', value: 42 },
        { id: 'a2', label: 'v1.0', group: 'v1.0', value: 51 },
        { id: 'a3', label: 'v1.0', group: 'v1.0', value: 47 },
        { id: 'a4', label: 'v1.0', group: 'v1.0', value: 55 },
        { id: 'b1', label: 'v2.0', group: 'v2.0', value: 68 },
        { id: 'b2', label: 'v2.0', group: 'v2.0', value: 74 },
        { id: 'b3', label: 'v2.0', group: 'v2.0', value: 81 },
        { id: 'b4', label: 'v2.0', group: 'v2.0', value: 77 },
      ],
    },
  },
  Dumbbell: {
    file: 'dumbbell.json',
    data: {
      title: '改造前后对比',
      items: [
        { id: 'a1', label: '首页', group: '首页', value: 42 },
        { id: 'a2', label: '首页', group: '首页', value: 68 },
        { id: 'b1', label: '搜索', group: '搜索', value: 55 },
        { id: 'b2', label: '搜索', group: '搜索', value: 61 },
        { id: 'c1', label: '详情', group: '详情', value: 30 },
        { id: 'c2', label: '详情', group: '详情', value: 72 },
      ],
    },
  },
  Tornado: {
    file: 'tornado.json',
    data: {
      title: '方案影响因素',
      items: [
        { id: 'a', label: '性能', group: '方案 A', value: 38 },
        { id: 'b', label: '成本', group: '方案 A', value: -26 },
        { id: 'c', label: '交付', group: '方案 A', value: 14 },
        { id: 'd', label: '性能', group: '方案 B', value: 22 },
        { id: 'e', label: '成本', group: '方案 B', value: -34 },
        { id: 'f', label: '交付', group: '方案 B', value: 9 },
      ],
    },
  },
  Waffle: {
    file: 'waffle.json',
    data: {
      title: '目标达成情况',
      items: [
        { id: 'a', label: '营收目标', value: 78 },
        { id: 'b', label: '用户增长', value: 92 },
        { id: 'c', label: '成本控制', value: 61 },
      ],
    },
  },
  KpiCard: {
    file: 'kpi-card.json',
    data: {
      title: '季度核心指标',
      items: [
        { id: 'a', label: '月活用户', value: 1280000, metric: '128万', description: '较上季增长 18%' },
        { id: 'b', label: '付费转化', value: 6.4, metric: '6.4%', description: '高于目标 1.2pt' },
        { id: 'c', label: '客单价', value: 268, metric: '￥268', description: '稳定' },
      ],
    },
  },
  ProgressRing: {
    file: 'progress-ring.json',
    data: {
      title: '交付进度',
      items: [
        { id: 'a', label: '需求评审', value: 100 },
        { id: 'b', label: '设计交付', value: 72 },
        { id: 'c', label: '开发联调', value: 45 },
        { id: 'd', label: '验收上线', value: 20 },
      ],
    },
  },
  ProsCons: {
    file: 'pros-cons.json',
    data: {
      title: '两种方案对比',
      items: [
        { id: 'a', label: '上线速度快', group: '优点' },
        { id: 'b', label: '成本更低', group: '优点' },
        { id: 'c', label: '维护成本高', group: '缺点' },
        { id: 'd', label: '生态不完整', group: '缺点' },
      ],
    },
  },
  Pest: {
    file: 'pest.json',
    data: {
      title: '宏观环境扫描',
      items: [
        { id: 'p1', label: '数据合规趋严', group: '政策' },
        { id: 'e1', label: '算力成本下降', group: '经济' },
        { id: 's1', label: '远程协作普及', group: '社会' },
        { id: 't1', label: '大模型开源', group: '技术' },
      ],
    },
  },
  StateMachine: {
    file: 'state-machine.json',
    data: {
      title: '订单状态流转',
      items: [],
      graphData: {
        nodes: [
          { id: 'created', label: '待支付', type: 'start' },
          { id: 'paid', label: '已支付', type: 'process' },
          { id: 'check', label: '是否退款', type: 'decision' },
          { id: 'refund', label: '已退款', type: 'end' },
          { id: 'done', label: '已完成', type: 'end' },
        ],
        edges: [
          { from: 'created', to: 'paid', label: '支付' },
          { from: 'paid', to: 'check' },
          { from: 'check', to: 'refund', label: '申请退款' },
          { from: 'check', to: 'done', label: '确认收货' },
        ],
      },
    },
  },
  ErDiagram: {
    file: 'er-diagram.json',
    data: {
      title: '订单数据模型',
      items: [],
      graphData: {
        nodes: [
          { id: 'user', label: '用户', description: 'id: uuid\nname: string\nemail: string' },
          { id: 'order', label: '订单', description: 'id: uuid\nuser_id: uuid\namount: decimal' },
          { id: 'item', label: '订单项', description: 'id: uuid\nsku_id: uuid\nqty: int' },
        ],
        edges: [
          { from: 'user', to: 'order' },
          { from: 'order', to: 'item' },
        ],
      },
    },
  },
  NetworkTopology: {
    file: 'network-topology.json',
    data: {
      title: '服务链路拓扑',
      items: [],
      graphData: {
        nodes: [
          { id: 'gw', label: '网关' },
          { id: 'api', label: '订单服务' },
          { id: 'db', label: '主库' },
          { id: 'cache', label: '缓存' },
          { id: 'mq', label: '消息队列' },
        ],
        edges: [
          { from: 'gw', to: 'api' },
          { from: 'api', to: 'db' },
          { from: 'api', to: 'cache' },
          { from: 'api', to: 'mq' },
        ],
      },
    },
  },
  QuoteCard: {
    file: 'quote-card.json',
    data: {
      title: '产品信条',
      items: [
        { id: 'a', label: '把复杂留给自己，把简单交给用户。', description: '产品原则' },
        { id: 'b', label: '每一次点击都该有回应，每一个等待都该有交代。', description: '交互原则' },
      ],
    },
  },
  DecisionTree: {
    file: 'decision-tree.json',
    data: {
      title: '续费决策逻辑',
      items: [
        { id: 'root', label: '是否续费' },
        { id: 'a', label: '月活跃高', parentId: 'root', description: '是' },
        { id: 'b', label: '价格敏感', parentId: 'root', description: '否' },
        { id: 'c', label: '推荐年包', parentId: 'a', description: '是' },
        { id: 'd', label: '提供优惠', parentId: 'b', description: '是' },
      ],
    },
  },
  FeatureGrid: {
    file: 'feature-grid.json',
    data: {
      title: '功能覆盖对照',
      items: [
        { id: 'a1', label: '实时协同', group: '编辑器' },
        { id: 'a2', label: '版本回滚', group: '编辑器' },
        { id: 'b1', label: '实时协同', group: '协作' },
        { id: 'b2', label: '权限管理', group: '协作' },
        { id: 'c1', label: '版本回滚', group: '运维' },
      ],
    },
  },
  BusinessModelCanvas: {
    file: 'business-model-canvas.json',
    data: {
      title: '商业模式画布',
      items: [
        { id: 'a', label: '中小团队', group: '客户细分' },
        { id: 'b', label: '协作平台', group: '核心资源' },
        { id: 'c', label: '按席位订阅', group: '收入来源' },
        { id: 'd', label: '渠道合作', group: '渠道通路' },
      ],
    },
  },
  RadialBar: {
    file: 'radial-bar.json',
    data: {
      title: '五维能力评估',
      items: [
        { id: 'a', label: '性能', value: 82 },
        { id: 'b', label: '易用', value: 64 },
        { id: 'c', label: '扩展', value: 91 },
        { id: 'd', label: '稳定', value: 73 },
        { id: 'e', label: '成本', value: 58 },
      ],
    },
  },
  Chord: {
    file: 'chord.json',
    data: {
      title: '用户迁移矩阵',
      items: [],
      graphData: {
        nodes: [
          { id: 'a', label: '免费' },
          { id: 'b', label: '基础版' },
          { id: 'c', label: '专业版' },
          { id: 'd', label: '企业版' },
        ],
        edges: [
          { from: 'a', to: 'b', value: 30 },
          { from: 'b', to: 'c', value: 18 },
          { from: 'c', to: 'd', value: 9 },
          { from: 'a', to: 'c', value: 6 },
          { from: 'b', to: 'd', value: 4 },
          { from: 'c', to: 'b', value: 5 },
        ],
      },
    },
  },
  StripPlot: {
    file: 'strip-plot.json',
    data: {
      title: '各渠道延迟分布',
      items: [
        { id: 'a1', label: '40', group: '直连', value: 42 },
        { id: 'a2', label: '55', group: '直连', value: 55 },
        { id: 'a3', label: '48', group: '直连', value: 48 },
        { id: 'a4', label: '61', group: '直连', value: 61 },
        { id: 'b1', label: '90', group: '代理', value: 90 },
        { id: 'b2', label: '104', group: '代理', value: 104 },
        { id: 'b3', label: '88', group: '代理', value: 88 },
        { id: 'b4', label: '120', group: '代理', value: 120 },
      ],
    },
  },
  PopulationPyramid: {
    file: 'population-pyramid.json',
    data: {
      title: '用户年龄结构',
      items: [
        { id: 'm1', label: '0-18', group: '男', value: 120 },
        { id: 'm2', label: '19-30', group: '男', value: 260 },
        { id: 'm3', label: '31-45', group: '男', value: 310 },
        { id: 'm4', label: '46+', group: '男', value: 180 },
        { id: 'f1', label: '0-18', group: '女', value: 110 },
        { id: 'f2', label: '19-30', group: '女', value: 240 },
        { id: 'f3', label: '31-45', group: '女', value: 285 },
        { id: 'f4', label: '46+', group: '女', value: 210 },
      ],
    },
  },
  Gantt: {
    file: 'gantt.json',
    data: {
      title: '版本迭代排期',
      items: [
        { id: 'a', label: '需求调研', group: '产品', value: 1, duration: 2 },
        { id: 'b', label: '原型设计', group: '设计', value: 3, duration: 3 },
        { id: 'c', label: '视觉稿', group: '设计', value: 5, duration: 2 },
        { id: 'd', label: '前端开发', group: '研发', value: 4, duration: 4 },
        { id: 'e', label: '服务端开发', group: '研发', value: 3, duration: 5 },
        { id: 'f', label: '联调测试', group: '测试', value: 8, duration: 3 },
      ],
    },
  },
  Roadmap: {
    file: 'roadmap.json',
    data: {
      title: '年度产品路线图',
      items: [
        { id: 'a', label: '需求定义', group: 'Q1 规划', value: 1, duration: 4 },
        { id: 'b', label: 'MVP 上线', group: 'Q1 规划', value: 6, duration: 2 },
        { id: 'c', label: '灰度发布', group: 'Q2 交付', value: 10, duration: 3 },
        { id: 'd', label: '全量推广', group: 'Q2 交付', value: 14, duration: 2 },
        { id: 'e', label: '能力开放', group: 'Q3 生态', value: 18, duration: 4 },
      ],
    },
  },
  NetworkMatrix: {
    file: 'network-matrix.json',
    data: {
      title: '模块耦合度',
      items: [],
      graphData: {
        nodes: [
          { id: 'core', label: '核心' },
          { id: 'api', label: '接口' },
          { id: 'web', label: '前端' },
          { id: 'app', label: '客户端' },
        ],
        edges: [
          { from: 'core', to: 'api', value: 9 },
          { from: 'api', to: 'web', value: 6 },
          { from: 'api', to: 'app', value: 5 },
          { from: 'web', to: 'app', value: 2 },
        ],
      },
    },
  },
  StackArea: {
    file: 'stack-area.json',
    data: {
      title: '流量来源构成',
      items: [
        { id: 'a1', label: '1月', group: '自然', value: 120 },
        { id: 'a2', label: '1月', group: '付费', value: 60 },
        { id: 'a3', label: '1月', group: '推荐', value: 30 },
        { id: 'b1', label: '2月', group: '自然', value: 150 },
        { id: 'b2', label: '2月', group: '付费', value: 90 },
        { id: 'b3', label: '2月', group: '推荐', value: 55 },
        { id: 'c1', label: '3月', group: '自然', value: 180 },
        { id: 'c2', label: '3月', group: '付费', value: 140 },
        { id: 'c3', label: '3月', group: '推荐', value: 80 },
      ],
    },
  },
  TimelineVertical: {
    file: 'timeline-vertical.json',
    data: {
      title: '版本发布记录',
      items: [
        { id: 'a', label: 'v1.0 首个公测版', description: '打通核心链路' },
        { id: 'b', label: 'v1.2 协作能力', description: '多人实时编辑上线' },
        { id: 'c', label: 'v1.5 开放平台', description: '插件生态启动' },
        { id: 'd', label: 'v2.0 全新工作台', description: '界面与性能重构' },
      ],
    },
  },
  MultiLine: {
    file: 'multi-line.json',
    data: {
      title: '各渠道月度走势',
      items: [
        { id: 'a1', label: '1月', group: '直营', value: 120 },
        { id: 'a2', label: '2月', group: '直营', value: 138 },
        { id: 'a3', label: '3月', group: '直营', value: 152 },
        { id: 'b1', label: '1月', group: '渠道', value: 90 },
        { id: 'b2', label: '2月', group: '渠道', value: 110 },
        { id: 'b3', label: '3月', group: '渠道', value: 168 },
      ],
    },
  },
  MultiRadar: {
    file: 'multi-radar.json',
    data: {
      title: '两个版本能力对比',
      items: [
        { id: 'a1', label: '性能', group: '旧版', value: 60 },
        { id: 'a2', label: '稳定', group: '旧版', value: 80 },
        { id: 'a3', label: '易用', group: '旧版', value: 55 },
        { id: 'b1', label: '性能', group: '新版', value: 88 },
        { id: 'b2', label: '稳定', group: '新版', value: 76 },
        { id: 'b3', label: '易用', group: '新版', value: 92 },
      ],
    },
  },
  ProgressList: {
    file: 'progress-list.json',
    data: {
      title: '季度目标完成度',
      items: [
        { id: 'a', label: '新签客户', value: 86 },
        { id: 'b', label: '续约率', value: 64 },
        { id: 'c', label: '回款', value: 92 },
        { id: 'd', label: '品牌曝光', value: 45 },
      ],
    },
  },
  Sparkline: {
    file: 'sparkline.json',
    data: {
      title: '核心指标走势',
      items: [
        { id: 'a1', label: '1月', group: '活跃用户', value: 120 },
        { id: 'a2', label: '2月', group: '活跃用户', value: 145 },
        { id: 'a3', label: '3月', group: '活跃用户', value: 168 },
        { id: 'b1', label: '1月', group: '付费用户', value: 30 },
        { id: 'b2', label: '2月', group: '付费用户', value: 42 },
        { id: 'b3', label: '3月', group: '付费用户', value: 55 },
      ],
    },
  },
  Quadrant: {
    file: 'quadrant.json',
    data: {
      title: '产品优先级矩阵',
      items: [
        { id: 'a', label: '核心功能', value: 82, secondary: 74 },
        { id: 'b', label: '新模块', value: 64, secondary: 88 },
        { id: 'c', label: '旧功能', value: 40, secondary: 30 },
        { id: 'd', label: '试验项目', value: 22, secondary: 58 },
      ],
    },
  },
  BubbleScatter: {
    file: 'bubble-scatter.json',
    data: {
      title: '市场规模与增速',
      items: [
        { id: 'a', label: '云服务', value: 62, secondary: 90 },
        { id: 'b', label: '数据库', value: 48, secondary: 55 },
        { id: 'c', label: '安全', value: 30, secondary: 78 },
        { id: 'd', label: '监控', value: 22, secondary: 26 },
      ],
    },
  },
  StackedBarHorizontal: {
    file: 'stacked-bar-horizontal.json',
    data: {
      title: '收入构成',
      items: [
        { id: 'a1', label: '华东', group: '订阅', value: 120 },
        { id: 'a2', label: '华东', group: '服务', value: 40 },
        { id: 'b1', label: '华北', group: '订阅', value: 90 },
        { id: 'b2', label: '华北', group: '服务', value: 65 },
        { id: 'c1', label: '华南', group: '订阅', value: 70 },
        { id: 'c2', label: '华南', group: '服务', value: 30 },
      ],
    },
  },
  CalendarHeatmap: {
    file: 'calendar-heatmap.json',
    data: {
      title: '团队每日提交',
      items: Array.from({ length: 56 }, (_, i) => ({
        id: `d${i}`,
        label: String(i + 1),
        value: i % 7 >= 5 ? (i % 3) + 1 : ((i * 5) % 9) + 2,
      })),
    },
  },
  DualAxis: {
    file: 'dual-axis.json',
    data: {
      title: '量价走势',
      items: [
        { id: 'a', label: '1月', value: 120, secondary: 24 },
        { id: 'b', label: '2月', value: 168, secondary: 26 },
        { id: 'c', label: '3月', value: 210, secondary: 22 },
        { id: 'd', label: '4月', value: 265, secondary: 25 },
      ],
    },
  },
  Benchmark: {
    file: 'benchmark.json',
    data: {
      title: '门店业绩对标',
      items: [
        { id: 'a', label: '望京店', group: '华东', value: 182 },
        { id: 'b', label: '陆家嘴店', group: '华东', value: 146 },
        { id: 'c', label: '南山店', group: '华南', value: 205 },
        { id: 'd', label: '天河店', group: '华南', value: 128 },
      ],
    },
  },
  Fishbone: {
    file: 'fishbone.json',
    data: {
      title: '交付延迟根因分析',
      items: [
        { id: 'r', label: '交付延期' },
        { id: 'a1', label: '需求不清晰', group: '流程' },
        { id: 'a2', label: '排期冲突', group: '流程' },
        { id: 'b1', label: '第三方延迟', group: '资源' },
        { id: 'c1', label: '技术债累积', group: '技术' },
        { id: 'c2', label: '测试不足', group: '技术' },
      ],
    },
  },
  Venn: {
    file: 'venn.json',
    data: {
      title: '目标客群交集',
      items: [
        { id: 'a1', label: '中大型企业', group: '高客单,高频使用' },
        { id: 'a2', label: '初创团队', group: '高客单' },
        { id: 'b2', label: '开发者', group: '高频使用' },
      ],
    },
  },
  BumpChart: {
    file: 'bump-chart.json',
    data: {
      title: '季度品牌声量排名',
      items: [
        { id: 'a1', label: '品牌 A', group: 'Q1', value: 92 },
        { id: 'a2', label: '品牌 A', group: 'Q2', value: 78 },
        { id: 'b1', label: '品牌 B', group: 'Q1', value: 88 },
        { id: 'b2', label: '品牌 B', group: 'Q2', value: 95 },
        { id: 'c1', label: '品牌 C', group: 'Q1', value: 70 },
        { id: 'c2', label: '品牌 C', group: 'Q2', value: 84 },
      ],
    },
  },
  StackedBarPercent: {
    file: 'stacked-bar-percent.json',
    data: {
      title: '各渠道结构占比',
      items: [
        { id: 'a1', label: '直营', group: '新客', value: 120 },
        { id: 'a2', label: '直营', group: '老客', value: 80 },
        { id: 'b1', label: '渠道', group: '新客', value: 60 },
        { id: 'b2', label: '渠道', group: '老客', value: 140 },
      ],
    },
  },
  Alluvial: {
    file: 'alluvial.json',
    data: {
      title: '用户分层随时间迁移',
      items: [
        { id: 'a1', label: '新客', group: '1月', value: 120 },
        { id: 'a2', label: '活跃', group: '1月', value: 80 },
        { id: 'b1', label: '新客', group: '2月', value: 60 },
        { id: 'b2', label: '活跃', group: '2月', value: 110 },
        { id: 'b3', label: '流失', group: '2月', value: 30 },
        { id: 'c1', label: '新客', group: '3月', value: 40 },
        { id: 'c2', label: '活跃', group: '3月', value: 130 },
        { id: 'c3', label: '流失', group: '3月', value: 30 },
      ],
    },
  },
  CumulativeArea: {
    file: 'cumulative-area.json',
    data: {
      title: '累计交付量',
      items: [
        { id: 'a', label: '第1周', value: 18 },
        { id: 'b', label: '第2周', value: 26 },
        { id: 'c', label: '第3周', value: 34 },
        { id: 'd', label: '第4周', value: 42 },
      ],
    },
  },
  ConfusionMatrix: {
    file: 'confusion-matrix.json',
    data: {
      title: '模型判别质量',
      items: [
        { id: 'a', label: '猫', group: '猫', value: 92 },
        { id: 'b', label: '猫', group: '狗', value: 8 },
        { id: 'c', label: '狗', group: '猫', value: 11 },
        { id: 'd', label: '狗', group: '狗', value: 89 },
      ],
    },
  },
  Burndown: {
    file: 'burndown.json',
    data: {
      title: '迭代剩余工作量',
      items: [
        { id: 'a', label: 'D1', value: 120 },
        { id: 'b', label: 'D2', value: 104 },
        { id: 'c', label: 'D3', value: 82 },
        { id: 'd', label: 'D4', value: 61 },
        { id: 'e', label: 'D5', value: 40 },
      ],
    },
  },
  Kline: {
    file: 'kline.json',
    data: {
      title: '近四周收盘',
      items: [
        { id: 'a', label: '开', group: '第1周', value: 118 },
        { id: 'b', label: '高', group: '第1周', value: 126 },
        { id: 'c', label: '低', group: '第1周', value: 112 },
        { id: 'd', label: '收', group: '第1周', value: 121 },
        { id: 'e', label: '开', group: '第2周', value: 122 },
        { id: 'f', label: '高', group: '第2周', value: 130 },
        { id: 'g', label: '低', group: '第2周', value: 119 },
        { id: 'h', label: '收', group: '第2周', value: 128 },
      ],
    },
  },
  RangeBar: {
    file: 'range-bar.json',
    data: {
      title: '各环节响应耗时区间',
      items: [
        { id: 'a', label: '网关', value: 20, secondary: 60 },
        { id: 'b', label: '应用', value: 45, secondary: 130 },
        { id: 'c', label: '数据库', value: 90, secondary: 180 },
      ],
    },
  },
  CompareCards: {
    file: 'compare-cards.json',
    data: {
      title: '两种部署方案',
      items: [
        { id: 'a', label: '上线快', group: '自研', description: '两周可见效果' },
        { id: 'b', label: '成本高', group: '自研', description: '需长期维护' },
        { id: 'c', label: '上线慢', group: '采购', description: '流程走完再上线' },
        { id: 'd', label: '成本低', group: '采购', description: '按量付费' },
      ],
    },
  },
  PriorityMatrix: {
    file: 'priority-matrix.json',
    data: {
      title: '需求优先级',
      items: [
        { id: 'a', label: '登录改造', value: 20, secondary: 80 },
        { id: 'b', label: '报表导出', value: 70, secondary: 75 },
        { id: 'c', label: '换肤', value: 25, secondary: 20 },
        { id: 'd', label: '老系统重构', value: 90, secondary: 30 },
      ],
    },
  },
  DependencyGraph: {
    file: 'dependency-graph.json',
    data: {
      title: '服务依赖关系',
      items: [],
      graphData: {
        nodes: [
          { id: 'web', label: '前端应用' },
          { id: 'api', label: '接口服务' },
          { id: 'auth', label: '鉴权服务' },
          { id: 'order', label: '订单服务' },
          { id: 'db', label: '数据库' },
          { id: 'mq', label: '消息队列' },
        ],
        edges: [
          { from: 'web', to: 'api' },
          { from: 'web', to: 'auth' },
          { from: 'api', to: 'auth' },
          { from: 'api', to: 'order' },
          { from: 'order', to: 'db' },
          { from: 'order', to: 'mq' },
        ],
      },
    },
  },
  Milestone: {
    file: 'milestone.json',
    data: {
      title: '版本交付节奏',
      items: [
        { id: 'a', label: '需求冻结', group: '2026 Q1', value: 100 },
        { id: 'b', label: '灰度发布', group: '2026 Q2', value: 60 },
        { id: 'c', label: '全量上线', group: '2026 Q3', value: 20 },
        { id: 'd', label: '能力开放', group: '2026 Q4' },
      ],
    },
  },
  Honeycomb: {
    file: 'honeycomb.json',
    data: {
      title: '技术栈构成',
      items: [
        { id: 'a', label: 'TypeScript', group: '前端' },
        { id: 'b', label: 'React', group: '前端' },
        { id: 'c', label: 'Node.js', group: '服务端' },
        { id: 'd', label: 'PostgreSQL', group: '存储' },
        { id: 'e', label: 'Redis', group: '存储' },
        { id: 'f', label: 'Docker', group: '运维' },
        { id: 'g', label: 'Kubernetes', group: '运维' },
        { id: 'h', label: 'CI 流水线', group: '运维' },
      ],
    },
  },
  CorrelationMatrix: {
    file: 'correlation-matrix.json',
    data: {
      title: '指标相关性',
      items: [
        { id: 'a', label: '曝光', group: '点击', value: 0.82 },
        { id: 'b', label: '点击', group: '转化', value: 0.61 },
        { id: 'c', label: '曝光', group: '转化', value: 0.44 },
        { id: 'd', label: '价格', group: '转化', value: -0.38 },
        { id: 'e', label: '价格', group: '点击', value: -0.21 },
      ],
    },
  },
  DivergingBar: {
    file: 'diverging-bar.json',
    data: {
      title: '客户满意度分布',
      items: [
        { id: 'a', label: '产品易用性', group: '非常满意', value: 18 },
        { id: 'b', label: '产品易用性', group: '满意', value: 34 },
        { id: 'c', label: '产品易用性', group: '一般', value: 26 },
        { id: 'd', label: '产品易用性', group: '不满意', value: 14 },
        { id: 'e', label: '产品易用性', group: '非常不满意', value: 8 },
        { id: 'f', label: '售后响应', group: '非常满意', value: 12 },
        { id: 'g', label: '售后响应', group: '满意', value: 28 },
        { id: 'h', label: '售后响应', group: '一般', value: 32 },
        { id: 'i', label: '售后响应', group: '不满意', value: 19 },
        { id: 'j', label: '售后响应', group: '非常不满意', value: 9 },
      ],
    },
  },
  GoalBoard: {
    file: 'goal-board.json',
    data: {
      title: '季度目标看板',
      items: [
        { id: 'a', label: '提升留存', description: '次月留存达 45%', group: '增长', value: 72 },
        { id: 'b', label: '拉新渠道', description: '月新增 2 万', group: '增长', value: 54 },
        { id: 'c', label: '接口性能', description: 'P95 降到 200ms', group: '体验', value: 88 },
        { id: 'd', label: '设计系统', description: '组件覆盖 80%', group: '体验', value: 41 },
        { id: 'e', label: '故障演练', description: '季度两次', group: '稳定性', value: 33 },
      ],
    },
  },
  BulletChart: {
    file: 'bullet-chart.json',
    data: {
      title: '季度目标达成',
      items: [
        { id: 'a', label: '新增用户', value: 820, secondary: 900 },
        { id: 'b', label: '付费转化', value: 64, secondary: 80 },
        { id: 'c', label: '响应时长', value: 240, secondary: 300 },
        { id: 'd', label: '客诉工单', value: 18, secondary: 20 },
      ],
    },
  },
  DotPlot: {
    file: 'dot-plot.json',
    data: {
      title: '各版本评分对比',
      items: [
        { id: 'a', label: '性能', group: 'v1', value: 52 },
        { id: 'b', label: '性能', group: 'v2', value: 71 },
        { id: 'c', label: '性能', group: 'v3', value: 86 },
        { id: 'd', label: '稳定性', group: 'v1', value: 78 },
        { id: 'e', label: '稳定性', group: 'v2', value: 69 },
        { id: 'f', label: '稳定性', group: 'v3', value: 84 },
        { id: 'g', label: '易用性', group: 'v1', value: 41 },
        { id: 'h', label: '易用性', group: 'v2', value: 58 },
        { id: 'i', label: '易用性', group: 'v3', value: 74 },
      ],
    },
  },
  Marimekko: {
    file: 'marimekko.json',
    data: {
      title: '渠道结构构成',
      items: [
        { id: 'a', label: '自营', group: '线上', value: 320 },
        { id: 'b', label: '经销', group: '线上', value: 180 },
        { id: 'c', label: '直营', group: '线下', value: 260 },
        { id: 'd', label: '加盟', group: '线下', value: 140 },
      ],
    },
  },
  Beeswarm: {
    file: 'beeswarm.json',
    data: {
      title: '用户停留时长分布',
      items: [
        { id: 'a1', label: '新用户', group: '新用户', value: 2.4 },
        { id: 'a2', label: '新用户', group: '新用户', value: 3.1 },
        { id: 'a3', label: '新用户', group: '新用户', value: 3.6 },
        { id: 'a4', label: '新用户', group: '新用户', value: 4.2 },
        { id: 'a5', label: '新用户', group: '新用户', value: 5.0 },
        { id: 'a6', label: '新用户', group: '新用户', value: 6.3 },
        { id: 'a7', label: '新用户', group: '新用户', value: 7.8 },
        { id: 'b1', label: '老用户', group: '老用户', value: 8.2 },
        { id: 'b2', label: '老用户', group: '老用户', value: 9.1 },
        { id: 'b3', label: '老用户', group: '老用户', value: 9.4 },
        { id: 'b4', label: '老用户', group: '老用户', value: 10.6 },
        { id: 'b5', label: '老用户', group: '老用户', value: 12.0 },
        { id: 'b6', label: '老用户', group: '老用户', value: 14.5 },
      ],
    },
  },
  ECDF: {
    file: 'ecdf.json',
    data: {
      title: '接口响应时间累积分布',
      items: [
        { id: 'a1', label: '订单', group: '订单接口', value: 120 },
        { id: 'a2', label: '订单', group: '订单接口', value: 180 },
        { id: 'a3', label: '订单', group: '订单接口', value: 240 },
        { id: 'a4', label: '订单', group: '订单接口', value: 320 },
        { id: 'a5', label: '订单', group: '订单接口', value: 480 },
        { id: 'b1', label: '搜索', group: '搜索接口', value: 60 },
        { id: 'b2', label: '搜索', group: '搜索接口', value: 90 },
        { id: 'b3', label: '搜索', group: '搜索接口', value: 140 },
        { id: 'b4', label: '搜索', group: '搜索接口', value: 260 },
        { id: 'b5', label: '搜索', group: '搜索接口', value: 380 },
      ],
    },
  },
  Ridgeline: {
    file: 'ridgeline.json',
    data: {
      title: '各版本评分分布',
      items: [
        { id: 'a1', label: 'v1', group: 'v1', value: 52 },
        { id: 'a2', label: 'v1', group: 'v1', value: 61 },
        { id: 'a3', label: 'v1', group: 'v1', value: 68 },
        { id: 'b1', label: 'v2', group: 'v2', value: 64 },
        { id: 'b2', label: 'v2', group: 'v2', value: 72 },
        { id: 'b3', label: 'v2', group: 'v2', value: 81 },
        { id: 'c1', label: 'v3', group: 'v3', value: 74 },
        { id: 'c2', label: 'v3', group: 'v3', value: 86 },
        { id: 'c3', label: 'v3', group: 'v3', value: 92 },
      ],
    },
  },
  Raincloud: {
    file: 'raincloud.json',
    data: {
      title: '各团队交付周期',
      items: [
        { id: 'a1', label: '基础架构', group: '基础架构', value: 6 },
        { id: 'a2', label: '基础架构', group: '基础架构', value: 8 },
        { id: 'a3', label: '基础架构', group: '基础架构', value: 9 },
        { id: 'a4', label: '基础架构', group: '基础架构', value: 12 },
        { id: 'b1', label: '业务前端', group: '业务前端', value: 3 },
        { id: 'b2', label: '业务前端', group: '业务前端', value: 4 },
        { id: 'b3', label: '业务前端', group: '业务前端', value: 5 },
        { id: 'b4', label: '业务前端', group: '业务前端', value: 7 },
        { id: 'c1', label: '数据平台', group: '数据平台', value: 10 },
        { id: 'c2', label: '数据平台', group: '数据平台', value: 14 },
        { id: 'c3', label: '数据平台', group: '数据平台', value: 18 },
      ],
    },
  },
  BoxPlotHorizontal: {
    file: 'box-plot-horizontal.json',
    data: {
      title: '各区域订单金额',
      items: [
        { id: 'a1', label: '华东', group: '华东', value: 320 },
        { id: 'a2', label: '华东', group: '华东', value: 410 },
        { id: 'a3', label: '华东', group: '华东', value: 520 },
        { id: 'a4', label: '华东', group: '华东', value: 780 },
        { id: 'a5', label: '华东', group: '华东', value: 960 },
        { id: 'b1', label: '华北', group: '华北', value: 210 },
        { id: 'b2', label: '华北', group: '华北', value: 290 },
        { id: 'b3', label: '华北', group: '华北', value: 340 },
        { id: 'b4', label: '华北', group: '华北', value: 480 },
        { id: 'c1', label: '西南', group: '西南', value: 150 },
        { id: 'c2', label: '西南', group: '西南', value: 180 },
        { id: 'c3', label: '西南', group: '西南', value: 240 },
        { id: 'c4', label: '西南', group: '西南', value: 310 },
      ],
    },
  },
  ViolinHorizontal: {
    file: 'violin-horizontal.json',
    data: {
      title: '各城市商品均价',
      items: [
        { id: 'a1', label: '北京', group: '北京', value: 268 },
        { id: 'a2', label: '北京', group: '北京', value: 312 },
        { id: 'a3', label: '北京', group: '北京', value: 356 },
        { id: 'b1', label: '成都', group: '成都', value: 188 },
        { id: 'b2', label: '成都', group: '成都', value: 214 },
        { id: 'b3', label: '成都', group: '成都', value: 246 },
        { id: 'b4', label: '成都', group: '成都', value: 298 },
        { id: 'c1', label: '深圳', group: '深圳', value: 302 },
        { id: 'c2', label: '深圳', group: '深圳', value: 368 },
        { id: 'c3', label: '深圳', group: '深圳', value: 430 },
      ],
    },
  },
  HexBin: {
    file: 'hex-bin.json',
    data: {
      title: '用户行为聚集分布',
      items: [
        { id: 'a1', label: 'p1', value: 18, secondary: 42 },
        { id: 'a2', label: 'p2', value: 26, secondary: 55 },
        { id: 'a3', label: 'p3', value: 34, secondary: 48 },
        { id: 'a4', label: 'p4', value: 45, secondary: 72 },
        { id: 'a5', label: 'p5', value: 47, secondary: 68 },
        { id: 'a6', label: 'p6', value: 61, secondary: 84 },
        { id: 'a7', label: 'p7', value: 74, secondary: 78 },
        { id: 'b1', label: 'p8', value: 22, secondary: 36 },
        { id: 'b2', label: 'p9', value: 23, secondary: 33 },
        { id: 'b3', label: 'p10', value: 38, secondary: 25 },
        { id: 'b4', label: 'p11', value: 48, secondary: 32 },
        { id: 'b5', label: 'p12', value: 58, secondary: 28 },
        { id: 'b6', label: 'p13', value: 68, secondary: 34 },
        { id: 'b7', label: 'p14', value: 80, secondary: 30 },
      ],
    },
  },
  RugPlot: {
    file: 'rug-plot.json',
    data: {
      title: '各渠道订单金额分布',
      items: [
        { id: 'a1', label: '线上', group: '线上', value: 120 },
        { id: 'a2', label: '线上', group: '线上', value: 180 },
        { id: 'a3', label: '线上', group: '线上', value: 260 },
        { id: 'a4', label: '线上', group: '线上', value: 340 },
        { id: 'a5', label: '线上', group: '线上', value: 420 },
        { id: 'b1', label: '门店', group: '门店', value: 90 },
        { id: 'b2', label: '门店', group: '门店', value: 150 },
        { id: 'b3', label: '门店', group: '门店', value: 210 },
        { id: 'b4', label: '门店', group: '门店', value: 290 },
        { id: 'b5', label: '门店', group: '门店', value: 380 },
      ],
    },
  },
  ConfidenceInterval: {
    file: 'confidence-interval.json',
    data: {
      title: '关键指标估计与波动',
      items: [
        { id: 'a', label: '平均满意度', value: 82, secondary: 5 },
        { id: 'b', label: '次日留存', value: 46, secondary: 4 },
        { id: 'c', label: '客单价', value: 268, secondary: 32 },
        { id: 'd', label: '退款率', value: 3.4, secondary: 0.8 },
      ],
    },
  },
  AreaRange: {
    file: 'area-range.json',
    data: {
      title: '核心接口延迟区间',
      items: [
        { id: 'a1', label: 'Q1', group: '订单接口', value: 420, secondary: 260 },
        { id: 'a2', label: 'Q2', group: '订单接口', value: 380, secondary: 220 },
        { id: 'a3', label: 'Q3', group: '订单接口', value: 340, secondary: 180 },
        { id: 'a4', label: 'Q4', group: '订单接口', value: 300, secondary: 150 },
        { id: 'b1', label: 'Q1', group: '搜索接口', value: 260, secondary: 140 },
        { id: 'b2', label: 'Q2', group: '搜索接口', value: 230, secondary: 120 },
        { id: 'b3', label: 'Q3', group: '搜索接口', value: 210, secondary: 100 },
        { id: 'b4', label: 'Q4', group: '搜索接口', value: 190, secondary: 90 },
      ],
    },
  },
  ForceGraph: {
    file: 'force-graph.json',
    data: {
    title: '协作关系网络',
    items: [],
    graphData: {
      nodes: [
        { id: 'n1', label: '产品' },
        { id: 'n2', label: '设计' },
        { id: 'n3', label: '前端' },
        { id: 'n4', label: '后端' },
        { id: 'n5', label: '数据' },
        { id: 'n6', label: '测试' },
        { id: 'n7', label: '运营' },
        { id: 'n8', label: '客服' },
      ],
      edges: [
        { from: 'n1', to: 'n2' },
        { from: 'n1', to: 'n3' },
        { from: 'n1', to: 'n4' },
        { from: 'n1', to: 'n7' },
        { from: 'n2', to: 'n3' },
        { from: 'n2', to: 'n6' },
        { from: 'n3', to: 'n6' },
        { from: 'n4', to: 'n5' },
        { from: 'n4', to: 'n8' },
        { from: 'n5', to: 'n7' },
        { from: 'n7', to: 'n8' },
      ],
    },
  },
  },
  BipartiteGraph: {
    file: 'bipartite-graph.json',
    data: {
    title: '学员与课程报名关系',
    items: [],
    graphData: {
      nodes: [
        { id: 'u1', label: '张三' },
        { id: 'u2', label: '李四' },
        { id: 'u3', label: '王五' },
        { id: 'u4', label: '赵六' },
        { id: 'm1', label: '课程 A' },
        { id: 'm2', label: '课程 B' },
        { id: 'm3', label: '课程 C' },
      ],
      edges: [
        { from: 'u1', to: 'm1' },
        { from: 'u1', to: 'm2' },
        { from: 'u2', to: 'm2' },
        { from: 'u2', to: 'm3' },
        { from: 'u3', to: 'm1' },
        { from: 'u3', to: 'm3' },
        { from: 'u4', to: 'm2' },
      ],
    },
  },
  },
  ClusterGraph: {
    file: 'cluster-graph.json',
    data: {
    title: '平台模块聚类',
    items: [],
    graphData: {
      nodes: [
        { id: 'a1', label: '核心' },
        { id: 'a2', label: '缓存' },
        { id: 'a3', label: '队列' },
        { id: 'b1', label: '埋点' },
        { id: 'b2', label: '报表' },
        { id: 'b3', label: '看板' },
        { id: 'c1', label: '风控' },
      ],
      edges: [
        { from: 'a1', to: 'a2' },
        { from: 'a1', to: 'a3' },
        { from: 'b1', to: 'b2' },
        { from: 'b2', to: 'b3' },
        { from: 'c1', to: 'a1' },
        { from: 'b1', to: 'b3' },
      ],
    },
  },
  },
  InfluenceMap: {
    file: 'influence-map.json',
    data: {
    title: '协作关系网络',
    items: [],
    graphData: {
      nodes: [
        { id: 'n1', label: '产品' },
        { id: 'n2', label: '设计' },
        { id: 'n3', label: '前端' },
        { id: 'n4', label: '后端' },
        { id: 'n5', label: '数据' },
        { id: 'n6', label: '测试' },
        { id: 'n7', label: '运营' },
        { id: 'n8', label: '客服' },
      ],
      edges: [
        { from: 'n1', to: 'n2' },
        { from: 'n1', to: 'n3' },
        { from: 'n1', to: 'n4' },
        { from: 'n1', to: 'n7' },
        { from: 'n2', to: 'n3' },
        { from: 'n2', to: 'n6' },
        { from: 'n3', to: 'n6' },
        { from: 'n4', to: 'n5' },
        { from: 'n4', to: 'n8' },
        { from: 'n5', to: 'n7' },
        { from: 'n7', to: 'n8' },
      ],
    },
  },
  },
  TopicMap: {
    file: 'topic-map.json',
    data: {
    title: '讨论主题分布',
    items: [],
    graphData: {
      nodes: [
        { id: 'n1', label: '产品' },
        { id: 'n2', label: '设计' },
        { id: 'n3', label: '前端' },
        { id: 'n4', label: '后端' },
        { id: 'n5', label: '数据' },
        { id: 'n6', label: '测试' },
        { id: 'n7', label: '运营' },
        { id: 'n8', label: '客服' },
      ],
      edges: [
        { from: 'n1', to: 'n2' },
        { from: 'n1', to: 'n3' },
        { from: 'n1', to: 'n4' },
        { from: 'n1', to: 'n7' },
        { from: 'n2', to: 'n3' },
        { from: 'n2', to: 'n6' },
        { from: 'n3', to: 'n6' },
        { from: 'n4', to: 'n5' },
        { from: 'n4', to: 'n8' },
        { from: 'n5', to: 'n7' },
        { from: 'n7', to: 'n8' },
      ],
    },
  },
  },
  ValueNetwork: {
    file: 'value-network.json',
    data: {
    title: '用户价值流转',
    items: [],
    graphData: {
      nodes: [
        { id: 'v1', label: '流量入口', value: 90 },
        { id: 'v2', label: '注册转化', value: 62 },
        { id: 'v3', label: '试用激活', value: 48 },
        { id: 'v4', label: '付费订阅', value: 30 },
        { id: 'v5', label: '续费', value: 22 },
        { id: 'v6', label: '推荐', value: 16 },
      ],
      edges: [
        { from: 'v1', to: 'v2', value: 80 },
        { from: 'v1', to: 'v6', value: 24 },
        { from: 'v2', to: 'v3', value: 55 },
        { from: 'v3', to: 'v4', value: 40 },
        { from: 'v4', to: 'v5', value: 26 },
        { from: 'v6', to: 'v3', value: 18 },
      ],
    },
  },
  },
  LinkStrength: {
    file: 'link-strength.json',
    data: {
    title: '合作强度分布',
    items: [],
    graphData: {
      nodes: [
        { id: 's1', label: '核心团队' },
        { id: 's2', label: '渠道伙伴' },
        { id: 's3', label: '技术顾问' },
        { id: 's4', label: '投资方' },
        { id: 's5', label: '媒体' },
      ],
      edges: [
        { from: 's1', to: 's2', value: 82 },
        { from: 's1', to: 's3', value: 64 },
        { from: 's1', to: 's4', value: 48 },
        { from: 's1', to: 's5', value: 20 },
        { from: 's2', to: 's5', value: 12 },
      ],
    },
  },
  },
  NeighborhoodGraph: {
    file: 'neighborhood-graph.json',
    data: {
    title: '产品经理的协作关系',
    items: [],
    graphData: {
      nodes: [
        { id: 'n1', label: '产品' },
        { id: 'n2', label: '设计' },
        { id: 'n3', label: '前端' },
        { id: 'n4', label: '后端' },
        { id: 'n5', label: '数据' },
        { id: 'n6', label: '测试' },
        { id: 'n7', label: '运营' },
        { id: 'n8', label: '客服' },
      ],
      edges: [
        { from: 'n1', to: 'n2' },
        { from: 'n1', to: 'n3' },
        { from: 'n1', to: 'n4' },
        { from: 'n1', to: 'n7' },
        { from: 'n2', to: 'n3' },
        { from: 'n2', to: 'n6' },
        { from: 'n3', to: 'n6' },
        { from: 'n4', to: 'n5' },
        { from: 'n4', to: 'n8' },
        { from: 'n5', to: 'n7' },
        { from: 'n7', to: 'n8' },
      ],
    },
  },
  },
  MetroMap: {
    file: 'metro-map.json',
    data: {
    title: '城市轨道交通线路',
    items: [
      { id: 'm1', label: '机场', group: '1 号线' },
      { id: 'm2', label: '国际航站', group: '1 号线' },
      { id: 'm3', label: '中央车站', group: '1 号线' },
      { id: 'm4', label: '博物馆', group: '1 号线' },
      { id: 'm5', label: '大学城', group: '1 号线' },
      { id: 'n1', label: '科技园', group: '2 号线' },
      { id: 'n2', label: '金融街', group: '2 号线' },
      { id: 'n3', label: '中央车站', group: '2 号线' },
      { id: 'n4', label: '老城区', group: '2 号线' },
    ],
  },
  },
  RadialTree: {
    file: 'radial-tree.json',
    data: {
    title: '平台能力层级',
    items: [
      { id: 'r1', label: '平台' },
      { id: 'r2', label: '交易', parentId: 'r1' },
      { id: 'r3', label: '内容', parentId: 'r1' },
      { id: 'r4', label: '支付', parentId: 'r2' },
      { id: 'r5', label: '履约', parentId: 'r2' },
      { id: 'r6', label: '创作', parentId: 'r3' },
      { id: 'r7', label: '审核', parentId: 'r3' },
      { id: 'r8', label: '分账', parentId: 'r4' },
    ],
  },
  },
  Burnup: {
    file: 'burnup.json',
    data: {
      title: '季度交付燃起',
      items: [
        { id: 'b1', label: 'W1', group: '范围', value: 40 },
        { id: 'b2', label: 'W2', group: '范围', value: 52 },
        { id: 'b3', label: 'W3', group: '范围', value: 58 },
        { id: 'b4', label: 'W4', group: '范围', value: 60 },
        { id: 'b5', label: 'W1', group: '已完成', value: 8 },
        { id: 'b6', label: 'W2', group: '已完成', value: 19 },
        { id: 'b7', label: 'W3', group: '已完成', value: 33 },
        { id: 'b8', label: 'W4', group: '已完成', value: 47 },
      ],
    },
  },
  CumulativeFlow: {
    file: 'cumulative-flow.json',
    data: {
      title: '看板累计流量',
      items: [
        { id: 'c1', label: 'W1', group: '已完成', value: 8 },
        { id: 'c2', label: 'W1', group: '进行中', value: 11 },
        { id: 'c3', label: 'W1', group: '待办', value: 21 },
        { id: 'c4', label: 'W2', group: '已完成', value: 19 },
        { id: 'c5', label: 'W2', group: '进行中', value: 13 },
        { id: 'c6', label: 'W2', group: '待办', value: 20 },
        { id: 'c7', label: 'W3', group: '已完成', value: 33 },
        { id: 'c8', label: 'W3', group: '进行中', value: 9 },
        { id: 'c9', label: 'W3', group: '待办', value: 18 },
        { id: 'c10', label: 'W4', group: '已完成', value: 47 },
        { id: 'c11', label: 'W4', group: '进行中', value: 7 },
        { id: 'c12', label: 'W4', group: '待办', value: 13 },
      ],
    },
  },
  ThroughputChart: {
    file: 'throughput-chart.json',
    data: {
      title: '团队每周吞吐量',
      items: [
        { id: 't1', label: 'W1', value: 14 },
        { id: 't2', label: 'W2', value: 18 },
        { id: 't3', label: 'W3', value: 11 },
        { id: 't4', label: 'W4', value: 22 },
        { id: 't5', label: 'W5', value: 19 },
        { id: 't6', label: 'W6', value: 24 },
      ],
    },
  },
  CycleTimeScatter: {
    file: 'cycle-time-scatter.json',
    data: {
      title: '事项完成周期',
      items: [
        { id: 's1', label: 'a', value: 3, secondary: 2.5 },
        { id: 's2', label: 'b', value: 6, secondary: 3.1 },
        { id: 's3', label: 'c', value: 9, secondary: 2.2 },
        { id: 's4', label: 'd', value: 12, secondary: 4.0 },
        { id: 's5', label: 'e', value: 15, secondary: 3.4 },
        { id: 's6', label: 'f', value: 18, secondary: 5.1 },
        { id: 's7', label: 'g', value: 21, secondary: 4.2 },
        { id: 's8', label: 'h', value: 24, secondary: 6.0 },
      ],
    },
  },
  DurationChart: {
    file: 'duration-chart.json',
    data: {
      title: '关键任务工期',
      items: [
        { id: 'd1', label: '需求评审', value: 3 },
        { id: 'd2', label: '接口设计', value: 5 },
        { id: 'd3', label: '核心开发', value: 12 },
        { id: 'd4', label: '联调测试', value: 7 },
        { id: 'd5', label: '灰度发布', value: 4 },
      ],
    },
  },
  ActivityStrip: {
    file: 'activity-strip.json',
    data: {
      title: '近 28 天投入节奏',
      items: [
        { id: 'a1', label: 'D1', value: 3 },
        { id: 'a2', label: 'D2', value: 6 },
        { id: 'a3', label: 'D3', value: 0 },
        { id: 'a4', label: 'D4', value: 8 },
        { id: 'a5', label: 'D5', value: 5 },
        { id: 'a6', label: 'D6', value: 1 },
        { id: 'a7', label: 'D7', value: 0 },
        { id: 'a8', label: 'D8', value: 7 },
        { id: 'a9', label: 'D9', value: 9 },
        { id: 'a10', label: 'D10', value: 4 },
        { id: 'a11', label: 'D11', value: 6 },
        { id: 'a12', label: 'D12', value: 8 },
        { id: 'a13', label: 'D13', value: 2 },
        { id: 'a14', label: 'D14', value: 0 },
        { id: 'a15', label: 'D15', value: 5 },
        { id: 'a16', label: 'D16', value: 9 },
        { id: 'a17', label: 'D17', value: 11 },
        { id: 'a18', label: 'D18', value: 7 },
        { id: 'a19', label: 'D19', value: 3 },
        { id: 'a20', label: 'D20', value: 0 },
        { id: 'a21', label: 'D21', value: 0 },
        { id: 'a22', label: 'D22', value: 6 },
        { id: 'a23', label: 'D23', value: 8 },
        { id: 'a24', label: 'D24', value: 12 },
        { id: 'a25', label: 'D25', value: 9 },
        { id: 'a26', label: 'D26', value: 5 },
        { id: 'a27', label: 'D27', value: 4 },
        { id: 'a28', label: 'D28', value: 7 },
      ],
    },
  },
  SeasonalityHeatmap: {
    file: 'seasonality-heatmap.json',
    data: {
      title: '月度营收季节性',
      items: [
        { id: 'y1a', label: '1月', group: '2025', value: 128 },
        { id: 'y1b', label: '2月', group: '2025', value: 96 },
        { id: 'y1c', label: '3月', group: '2025', value: 152 },
        { id: 'y1d', label: '4月', group: '2025', value: 164 },
        { id: 'y1e', label: '5月', group: '2025', value: 148 },
        { id: 'y1f', label: '6月', group: '2025', value: 186 },
        { id: 'y1g', label: '7月', group: '2025', value: 172 },
        { id: 'y1h', label: '8月', group: '2025', value: 158 },
        { id: 'y1i', label: '9月', group: '2025', value: 198 },
        { id: 'y1j', label: '10月', group: '2025', value: 224 },
        { id: 'y1k', label: '11月', group: '2025', value: 262 },
        { id: 'y1l', label: '12月', group: '2025', value: 298 },
        { id: 'y2a', label: '1月', group: '2026', value: 156 },
        { id: 'y2b', label: '2月', group: '2026', value: 118 },
        { id: 'y2c', label: '3月', group: '2026', value: 182 },
        { id: 'y2d', label: '4月', group: '2026', value: 196 },
        { id: 'y2e', label: '5月', group: '2026', value: 174 },
        { id: 'y2f', label: '6月', group: '2026', value: 214 },
        { id: 'y2g', label: '7月', group: '2026', value: 202 },
        { id: 'y2h', label: '8月', group: '2026', value: 188 },
        { id: 'y2i', label: '9月', group: '2026', value: 236 },
        { id: 'y2j', label: '10月', group: '2026', value: 268 },
        { id: 'y2k', label: '11月', group: '2026', value: 312 },
        { id: 'y2l', label: '12月', group: '2026', value: 346 },
      ],
    },
  },
  ReleaseTimeline: {
    file: 'release-timeline.json',
    data: {
      title: '版本发布节奏',
      items: [
        { id: 'r1', label: 'v1.0', description: '首个公开版本', value: 1 },
        { id: 'r2', label: 'v1.1', description: '模板市场上线', value: 4 },
        { id: 'r3', label: 'v1.5', description: '支持团队协作', value: 7 },
        { id: 'r4', label: 'v2.0', description: '全新编辑器', value: 12 },
        { id: 'r5', label: 'v2.1', description: '性能优化', value: 14 },
      ],
    },
  },
  TimeBudget: {
    file: 'time-budget.json',
    data: {
      title: '工时预算执行',
      items: [
        { id: 'p1', label: '需求调研', value: 26, secondary: 24 },
        { id: 'p2', label: '原型设计', value: 18, secondary: 22 },
        { id: 'p3', label: '前端开发', value: 46, secondary: 40 },
        { id: 'p4', label: '后端开发', value: 38, secondary: 44 },
        { id: 'p5', label: '测试验收', value: 16, secondary: 16 },
      ],
    },
  },
  WaitTimeChart: {
    file: 'wait-time-chart.json',
    data: {
      title: '工单响应等待分布',
      items: [
        { id: 'w1', label: 'w1', value: 12 },
        { id: 'w2', label: 'w2', value: 18 },
        { id: 'w3', label: 'w3', value: 24 },
        { id: 'w4', label: 'w4', value: 28 },
        { id: 'w5', label: 'w5', value: 32 },
        { id: 'w6', label: 'w6', value: 36 },
        { id: 'w7', label: 'w7', value: 40 },
        { id: 'w8', label: 'w8', value: 44 },
        { id: 'w9', label: 'w9', value: 48 },
        { id: 'w10', label: 'w10', value: 52 },
        { id: 'w11', label: 'w11', value: 58 },
        { id: 'w12', label: 'w12', value: 66 },
        { id: 'w13', label: 'w13', value: 72 },
        { id: 'w14', label: 'w14', value: 88 },
        { id: 'w15', label: 'w15', value: 96 },
      ],
    },
  },
  CirclePacking: {
    file: 'circle-packing.json',
    data: {
      title: '平台能力层级',
      items: [
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ],
    },
  },
  IndentedTree: {
    file: 'indented-tree.json',
    data: {
      title: '平台能力层级',
      items: [
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ],
    },
  },
  TreeTable: {
    file: 'tree-table.json',
    data: {
      title: '平台能力层级',
      items: [
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ],
    },
  },
  TreeCompare: {
    file: 'tree-compare.json',
    data: {
      title: '平台能力层级',
      items: [
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ],
    },
  },
  TreemapCompare: {
    file: 'treemap-compare.json',
    data: {
      title: '平台能力层级',
      items: [
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ],
    },
  },
  NestedOutline: {
    file: 'nested-outline.json',
    data: {
      title: '平台能力层级',
      items: [
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ],
    },
  },
  DepthHistogram: {
    file: 'depth-histogram.json',
    data: {
      title: '平台能力层级',
      items: [
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ],
    },
  },
  BranchBalance: {
    file: 'branch-balance.json',
    data: {
      title: '平台能力层级',
      items: [
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ],
    },
  },
  HierarchicalFlow: {
    file: 'hierarchical-flow.json',
    data: {
      title: '平台能力层级',
      items: [
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ],
    },
  },
  AncestorPath: {
    file: 'ancestor-path.json',
    data: {
      title: '平台能力层级',
      items: [
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ],
    },
  },
  MosaicPlot: {
    file: 'mosaic-plot.json',
    data: {
      title: '渠道 × 人群构成',
      items: [],
      tableData: {
        headers: ['渠道', '新客', '老客', '会员'],
        rows: [
          ['搜索', '420', '260', '120'],
          ['社交', '380', '180', '90'],
          ['直播', '300', '340', '260'],
          ['门店', '150', '210', '330'],
        ],
      },
    },
  },
  CohortMatrix: {
    file: 'cohort-matrix.json',
    data: {
      title: '用户留存队列',
      items: [],
      tableData: {
        headers: ['队列', '第0周', '第1周', '第2周', '第3周', '第4周'],
        rows: [
          ['一月队列', '100', '46', '32', '26', '22'],
          ['二月队列', '100', '52', '38', '30', ''],
          ['三月队列', '100', '48', '36', '', ''],
          ['四月队列', '100', '55', '', '', ''],
        ],
      },
    },
  },
  HeatTable: {
    file: 'heat-table.json',
    data: {
      title: '时段 × 星期活跃热力',
      items: [],
      tableData: {
        headers: ['时段', '周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        rows: [
          ['上午', '32', '30', '34', '36', '40', '58', '66'],
          ['午后', '45', '42', '48', '50', '62', '78', '84'],
          ['傍晚', '60', '58', '62', '66', '80', '90', '88'],
          ['夜间', '38', '36', '40', '44', '54', '62', '58'],
        ],
      },
    },
  },
  ContingencyTable: {
    file: 'contingency-table.json',
    data: {
      title: '品类 × 渠道订单数',
      items: [],
      tableData: {
        headers: ['品类', '搜索', '社交', '直播', '门店'],
        rows: [
          ['服饰', '210', '180', '260', '90'],
          ['数码', '320', '90', '130', '60'],
          ['家居', '150', '120', '180', '210'],
          ['美妆', '260', '300', '340', '70'],
        ],
      },
    },
  },
  MatrixDiff: {
    file: 'matrix-diff.json',
    data: {
      title: '改版前后指标对比',
      items: [],
      tableData: {
        headers: ['指标', '改版前', '改版后'],
        rows: [
          ['次日留存', '32', '41'],
          ['转化率', '18', '15.5'],
          ['客单价', '86', '104'],
          ['投诉率', '12', '7'],
          ['打开时长', '6.5', '9.2'],
        ],
      },
    },
  },
  BubbleMatrix: {
    file: 'bubble-matrix.json',
    data: {
      title: '功能 × 角色使用量',
      items: [],
      tableData: {
        headers: ['功能', '管理员', '运营', '开发', '访客'],
        rows: [
          ['看板', '420', '380', '90', '60'],
          ['导出', '180', '320', '110', '0'],
          ['权限', '360', '80', '40', '0'],
          ['API', '120', '60', '520', '10'],
        ],
      },
    },
  },
  PairMatrix: {
    file: 'pair-matrix.json',
    data: {
      title: '棋手对抗战绩',
      items: [
        { id: 'p1', label: '甲', group: '乙', value: 3 },
        { id: 'p2', label: '甲', group: '丙', value: 5 },
        { id: 'p3', label: '甲', group: '丁', value: 1 },
        { id: 'p4', label: '乙', group: '甲', value: 4 },
        { id: 'p5', label: '乙', group: '丙', value: 2 },
        { id: 'p6', label: '乙', group: '丁', value: 5 },
        { id: 'p7', label: '丙', group: '甲', value: 2 },
        { id: 'p8', label: '丙', group: '乙', value: 6 },
        { id: 'p9', label: '丙', group: '丁', value: 3 },
        { id: 'p10', label: '丁', group: '甲', value: 6 },
        { id: 'p11', label: '丁', group: '乙', value: 1 },
        { id: 'p12', label: '丁', group: '丙', value: 4 },
      ],
    },
  },
  CalendarCompare: {
    file: 'calendar-compare.json',
    data: {
      title: '十月与十一月打卡',
      items: [
        { id: 'o1', label: '1日', group: '十月', value: 8 },
        { id: 'o2', label: '2日', group: '十月', value: 6 },
        { id: 'o3', label: '3日', group: '十月', value: 4 },
        { id: 'o4', label: '4日', group: '十月', value: 2 },
        { id: 'o5', label: '5日', group: '十月', value: 9 },
        { id: 'o6', label: '6日', group: '十月', value: 7 },
        { id: 'o7', label: '7日', group: '十月', value: 5 },
        { id: 'o8', label: '8日', group: '十月', value: 3 },
        { id: 'o9', label: '9日', group: '十月', value: 1 },
        { id: 'o10', label: '10日', group: '十月', value: 8 },
        { id: 'o11', label: '11日', group: '十月', value: 6 },
        { id: 'o12', label: '12日', group: '十月', value: 4 },
        { id: 'o13', label: '13日', group: '十月', value: 2 },
        { id: 'o14', label: '14日', group: '十月', value: 9 },
        { id: 'o15', label: '15日', group: '十月', value: 7 },
        { id: 'o16', label: '16日', group: '十月', value: 5 },
        { id: 'o17', label: '17日', group: '十月', value: 3 },
        { id: 'o18', label: '18日', group: '十月', value: 1 },
        { id: 'o19', label: '19日', group: '十月', value: 8 },
        { id: 'o20', label: '20日', group: '十月', value: 6 },
        { id: 'o21', label: '21日', group: '十月', value: 4 },
        { id: 'o22', label: '22日', group: '十月', value: 2 },
        { id: 'o23', label: '23日', group: '十月', value: 9 },
        { id: 'o24', label: '24日', group: '十月', value: 7 },
        { id: 'o25', label: '25日', group: '十月', value: 5 },
        { id: 'o26', label: '26日', group: '十月', value: 3 },
        { id: 'o27', label: '27日', group: '十月', value: 1 },
        { id: 'o28', label: '28日', group: '十月', value: 8 },
        { id: 'o29', label: '29日', group: '十月', value: 6 },
        { id: 'o30', label: '30日', group: '十月', value: 4 },
        { id: 'o31', label: '31日', group: '十月', value: 2 },
        { id: 'n1', label: '1日', group: '十一月', value: 6 },
        { id: 'n2', label: '2日', group: '十一月', value: 2 },
        { id: 'n3', label: '3日', group: '十一月', value: 7 },
        { id: 'n4', label: '4日', group: '十一月', value: 3 },
        { id: 'n5', label: '5日', group: '十一月', value: 8 },
        { id: 'n6', label: '6日', group: '十一月', value: 4 },
        { id: 'n7', label: '7日', group: '十一月', value: 9 },
        { id: 'n8', label: '8日', group: '十一月', value: 5 },
        { id: 'n9', label: '9日', group: '十一月', value: 1 },
        { id: 'n10', label: '10日', group: '十一月', value: 6 },
        { id: 'n11', label: '11日', group: '十一月', value: 2 },
        { id: 'n12', label: '12日', group: '十一月', value: 7 },
        { id: 'n13', label: '13日', group: '十一月', value: 3 },
        { id: 'n14', label: '14日', group: '十一月', value: 8 },
        { id: 'n15', label: '15日', group: '十一月', value: 4 },
        { id: 'n16', label: '16日', group: '十一月', value: 9 },
        { id: 'n17', label: '17日', group: '十一月', value: 5 },
        { id: 'n18', label: '18日', group: '十一月', value: 1 },
        { id: 'n19', label: '19日', group: '十一月', value: 6 },
        { id: 'n20', label: '20日', group: '十一月', value: 2 },
        { id: 'n21', label: '21日', group: '十一月', value: 7 },
        { id: 'n22', label: '22日', group: '十一月', value: 3 },
        { id: 'n23', label: '23日', group: '十一月', value: 8 },
        { id: 'n24', label: '24日', group: '十一月', value: 4 },
        { id: 'n25', label: '25日', group: '十一月', value: 9 },
        { id: 'n26', label: '26日', group: '十一月', value: 5 },
        { id: 'n27', label: '27日', group: '十一月', value: 1 },
        { id: 'n28', label: '28日', group: '十一月', value: 6 },
        { id: 'n29', label: '29日', group: '十一月', value: 2 },
        { id: 'n30', label: '30日', group: '十一月', value: 7 },
    ],
    },
  },
  DensityMatrix: {
    file: 'density-matrix.json',
    data: {
      title: '价格 × 时长密度',
      items: [
        { id: 'd1', label: '', value: 20, secondary: 4 },
        { id: 'd2', label: '', value: 22, secondary: 5 },
        { id: 'd3', label: '', value: 19, secondary: 6 },
        { id: 'd4', label: '', value: 23, secondary: 4 },
        { id: 'd5', label: '', value: 21, secondary: 7 },
        { id: 'd6', label: '', value: 45, secondary: 10 },
        { id: 'd7', label: '', value: 48, secondary: 11 },
        { id: 'd8', label: '', value: 43, secondary: 12 },
        { id: 'd9', label: '', value: 50, secondary: 9 },
        { id: 'd10', label: '', value: 12, secondary: 3 },
        { id: 'd11', label: '', value: 30, secondary: 14 },
        { id: 'd12', label: '', value: 62, secondary: 16 },
        { id: 'd13', label: '', value: 70, secondary: 18 },
        { id: 'd14', label: '', value: 35, secondary: 8 },
        { id: 'd15', label: '', value: 41, secondary: 13 },
    ],
    },
  },
  GridMap: {
    file: 'grid-map.json',
    data: {
      title: '各区门店分布',
      items: [
        { id: 'g1', label: 'A1', group: '东区', value: 40 },
        { id: 'g2', label: 'A2', group: '东区', value: 26 },
        { id: 'g3', label: 'A3', group: '东区', value: 18 },
        { id: 'g4', label: 'A4', group: '东区', value: 33 },
        { id: 'g5', label: 'B1', group: '西区', value: 22 },
        { id: 'g6', label: 'B2', group: '西区', value: 48 },
        { id: 'g7', label: 'B3', group: '西区', value: 15 },
        { id: 'g8', label: 'C1', group: '南区', value: 30 },
        { id: 'g9', label: 'C2', group: '南区', value: 20 },
        { id: 'g10', label: 'C3', group: '南区', value: 12 },
        { id: 'g11', label: 'C4', group: '南区', value: 28 },
        { id: 'g12', label: 'C5', group: '南区', value: 36 },
        { id: 'g13', label: 'D1', group: '北区', value: 44 },
        { id: 'g14', label: 'D2', group: '北区', value: 25 },
      ],
    },
  },
  StatTiles: {
    file: 'stat-tiles.json',
    data: {
      title: '核心指标速览',
      items: [
        { id: 's1', label: '月活用户', value: 128400, secondary: 12.5, description: '较上月' },
        { id: 's2', label: '新增注册', value: 8420, secondary: -3.2, description: '较上月' },
        { id: 's3', label: '付费转化', value: 6.4, secondary: 0.8, description: '百分比' },
        { id: 's4', label: '客单价', value: 268, secondary: 5.1, description: '元' },
        { id: 's5', label: '次日留存', value: 43, secondary: 1.6, description: '百分比' },
        { id: 's6', label: '退款率', value: 1.8, secondary: -0.4, description: '百分比' },
      ],
    },
  },
  Checklist: {
    file: 'checklist.json',
    data: {
      title: '上线验收清单',
      items: [
        { id: 'c1', label: '需求评审通过', description: '产品与研发共同确认范围', value: 1 },
        { id: 'c2', label: '视觉稿定稿', description: '设计走查无遗留问题', value: 1 },
        { id: 'c3', label: '核心链路联调', description: '主流程跑通且无阻塞缺陷', value: 1 },
        { id: 'c4', label: '回归测试通过', description: 'P0 / P1 缺陷全部关闭', value: 0 },
        { id: 'c5', label: '灰度发布', description: '放量 10% 观察两小时', value: 0 },
      ],
    },
  },
  StepCards: {
    file: 'step-cards.json',
    data: {
      title: '发布流程',
      items: [
        { id: 'st1', label: '冻结代码', description: '关闭非紧急合并' },
        { id: 'st2', label: '跑通流水线', description: '单测与集成测试全绿' },
        { id: 'st3', label: '构建镜像', description: '打标签并推送仓库' },
        { id: 'st4', label: '灰度发布', description: '先放 10% 流量' },
        { id: 'st5', label: '全量发布', description: '确认指标后放量' },
      ],
    },
  },
  TeamRoster: {
    file: 'team-roster.json',
    data: {
      title: '项目团队名册',
      items: [
        { id: 'm1', label: '林知远', group: '产品', description: '需求与验收' },
        { id: 'm2', label: '沈望舒', group: '产品', description: '数据与增长' },
        { id: 'm3', label: '陆嘉行', group: '研发', description: '核心引擎' },
        { id: 'm4', label: '苏若冰', group: '研发', description: '渲染与导出' },
        { id: 'm5', label: '何清晏', group: '运营', description: '内容与渠道' },
        { id: 'm6', label: '郑思齐', group: '运营', description: '客户支持' },
      ],
    },
  },
  ContactCard: {
    file: 'contact-card.json',
    data: {
      title: '对接人名录',
      items: [
        { id: 'ct1', label: '林知远', group: '产品负责人', description: 'lin@example.com · 138-0000-1121' },
        { id: 'ct2', label: '陆嘉行', group: '技术负责人', description: 'lu@example.com · 138-0000-2233' },
        { id: 'ct3', label: '何清晏', group: '商务对接', description: 'he@example.com · 138-0000-3344' },
        { id: 'ct4', label: '苏若冰', group: '设计负责人', description: 'su@example.com · 138-0000-4455' },
      ],
    },
  },
  QuoteWall: {
    file: 'quote-wall.json',
    data: {
      title: '用户之声',
      items: [
        { id: 'q1', label: '把想法变成图这件事，终于不用再对着表格较劲了。', description: '产品设计师 · 陈' },
        { id: 'q2', label: '一周的汇报材料，现在半小时就能搞定。', description: '增长负责人 · 李' },
        { id: 'q3', label: '导出 PNG 这件事做得比我预期的还稳。', description: '前端工程师 · 王' },
        { id: 'q4', label: '客户第一次主动问我们是怎么做出来的。', description: '市场经理 · 张' },
      ],
    },
  },
  PricingTable: {
    file: 'pricing-table.json',
    data: {
      title: '版本定价与功能对照',
      items: [],
      tableData: {
        headers: ['功能', '基础版', '专业版', '旗舰版'],
        rows: [
          ['价格', '¥99', '¥299', '¥599'],
          ['独立站点', '✓', '✓', '✓'],
          ['自定义域名', '-', '✓', '✓'],
          ['数据分析', '✗', '✓', '✓'],
          ['专属客服', '✗', '-', '✓'],
          ['协作席位', '1 个', '10 个', '不限'],
        ],
      },
    },
  },
  FeatureCompare: {
    file: 'feature-compare.json',
    data: {
      title: '三款产品能力打分',
      items: [
        { id: 'f1', label: '性能', group: '产品 A', value: 90 },
        { id: 'f2', label: '易用性', group: '产品 A', value: 75 },
        { id: 'f3', label: '扩展性', group: '产品 A', value: 60 },
        { id: 'f4', label: '性能', group: '产品 B', value: 70 },
        { id: 'f5', label: '易用性', group: '产品 B', value: 95 },
        { id: 'f6', label: '扩展性', group: '产品 B', value: 80 },
        { id: 'f7', label: '性能', group: '产品 C', value: 85 },
        { id: 'f8', label: '易用性', group: '产品 C', value: 80 },
        { id: 'f9', label: '扩展性', group: '产品 C', value: 90 },
      ],
    },
  },
  SpecSheet: {
    file: 'spec-sheet.json',
    data: {
      title: '设备规格',
      items: [],
      tableData: {
        headers: ['规格项', '参数', '说明'],
        rows: [
          ['处理器', '八核 3.2GHz', '新一代神经网络引擎'],
          ['内存', '16GB', '统一内存架构'],
          ['存储', '512GB SSD', '每秒 3GB 读取'],
          ['屏幕', '14.2 英寸', '3024×1964 视网膜屏'],
          ['续航', '18 小时', '视频播放场景'],
          ['重量', '1.55 kg', '含电源适配器'],
        ],
      },
    },
  },
  VersionMatrix: {
    file: 'version-matrix.json',
    data: {
      title: '功能演进矩阵',
      items: [],
      tableData: {
        headers: ['功能', 'v1.0', 'v1.2', 'v2.0'],
        rows: [
          ['基础绘图', '✓', '-', '✓'],
          ['主题切换', '-', '✓', '✓'],
          ['导出 PNG', '✓', '✓', '✓'],
          ['团队协作', '-', '-', '✓'],
          ['自定义模板', '-', '-', '✓'],
        ],
      },
    },
  },
  PolarArea: {
    file: 'polarArea.json',
    data: {
  title: '各渠道订单构成',
  items: [
    { id: 'pa1', label: '搜索', value: 320 },
    { id: 'pa2', label: '社交', value: 240 },
    { id: 'pa3', label: '直播', value: 180 },
    { id: 'pa4', label: '门店', value: 120 },
    { id: 'pa5', label: '邮件', value: 60 },
  ],
    },
  },
  RadialStackedBar: {
    file: 'radialStackedBar.json',
    data: {
  title: '各分类构成',
  items: [
    { id: 'rs1', label: '华东', group: '线上', value: 320 },
    { id: 'rs2', label: '华东', group: '线下', value: 180 },
    { id: 'rs3', label: '华北', group: '线上', value: 260 },
    { id: 'rs4', label: '华北', group: '线下', value: 140 },
    { id: 'rs5', label: '华南', group: '线上', value: 210 },
    { id: 'rs6', label: '华南', group: '线下', value: 220 },
  ],
    },
  },
  RadialLine: {
    file: 'radialLine.json',
    data: {
  title: '一周节律',
  items: [
    { id: 'rl1', label: '周一', value: 42 },
    { id: 'rl2', label: '周二', value: 58 },
    { id: 'rl3', label: '周三', value: 71 },
    { id: 'rl4', label: '周四', value: 66 },
    { id: 'rl5', label: '周五', value: 88 },
    { id: 'rl6', label: '周六', value: 54 },
    { id: 'rl7', label: '周日', value: 37 },
  ],
    },
  },
  Windmill: {
    file: 'windmill.json',
    data: {
  title: '流量来源构成',
  items: [
    { id: 'wm1', label: '自然', value: 40 },
    { id: 'wm2', label: '推荐', value: 28 },
    { id: 'wm3', label: '投放', value: 18 },
    { id: 'wm4', label: '私域', value: 14 },
  ],
    },
  },
  Pinwheel: {
    file: 'pinwheel.json',
    data: {
  title: '转化来源构成',
  items: [
    { id: 'pw1', label: '直达', value: 46 },
    { id: 'pw2', label: '跳转', value: 24 },
    { id: 'pw3', label: '分享', value: 18 },
    { id: 'pw4', label: '搜索', value: 12 },
  ],
    },
  },
  SpiralChart: {
    file: 'spiralChart.json',
    data: {
  title: '逐轮推进',
  items: [
    { id: 'sc1', label: '第一轮', value: 12 },
    { id: 'sc2', label: '第二轮', value: 24 },
    { id: 'sc3', label: '第三轮', value: 33 },
    { id: 'sc4', label: '第四轮', value: 48 },
    { id: 'sc5', label: '第五轮', value: 56 },
    { id: 'sc6', label: '第六轮', value: 72 },
  ],
    },
  },
  ClockChart: {
    file: 'clockChart.json',
    data: {
  title: '一天各时段活跃',
  items: [
    { id: 'ck1', label: '6点', value: 12 },
    { id: 'ck2', label: '9点', value: 46 },
    { id: 'ck3', label: '12点', value: 68 },
    { id: 'ck4', label: '15点', value: 54 },
    { id: 'ck5', label: '18点', value: 82 },
    { id: 'ck6', label: '21点', value: 96 },
    { id: 'ck7', label: '24点', value: 38 },
  ],
    },
  },
  RadialProgress: {
    file: 'radialProgress.json',
    data: {
  title: '季度目标达成',
  items: [
    { id: 'rp1', label: '新增用户', value: 82 },
    { id: 'rp2', label: '付费转化', value: 64 },
    { id: 'rp3', label: '复购率', value: 91 },
    { id: 'rp4', label: '口碑推荐', value: 47 },
  ],
    },
  },
  GaugeMulti: {
    file: 'gaugeMulti.json',
    data: {
  title: '服务健康度',
  items: [
    { id: 'gm1', label: '可用性', value: 99.2, description: '过去 30 天' },
    { id: 'gm2', label: '响应时间', value: 76, description: '目标 80ms' },
    { id: 'gm3', label: '错误率', value: 92, description: '越低越好' },
    { id: 'gm4', label: '满意度', value: 84, description: '回收 1200 份' },
  ],
    },
  },
  SemiGauge: {
    file: 'semiGauge.json',
    data: {
  title: '本月目标完成度',
  items: [
    { id: 'sg1', label: '营收目标', value: 78, description: '已完成 78%，距离目标还差 22%' },
  ],
    },
  },
  SankeyCircular: {
    file: 'sankeyCircular.json',
    data: {
  title: '用户流转闭环',
  items: [],
  graphData: {
    nodes: [
      { id: 'visit', label: '访问', value: 100 },
      { id: 'trial', label: '试用', value: 60 },
      { id: 'pay', label: '付费', value: 25 },
      { id: 'churn', label: '流失', value: 40 },
      { id: 'invite', label: '邀请', value: 12 },
    ],
    edges: [
      { from: 'visit', to: 'trial', value: 60 },
      { from: 'visit', to: 'churn', value: 40 },
      { from: 'trial', to: 'pay', value: 25 },
      { from: 'trial', to: 'churn', value: 15 },
      { from: 'pay', to: 'invite', value: 12 },
      { from: 'invite', to: 'visit', value: 8 },
    ],
  },
    },
  },
  FlowStream: {
    file: 'flowStream.json',
    data: {
  title: '季度收入构成',
  items: [
    { id: 'fs1', label: 'Q1', group: '订阅', value: 42 },
    { id: 'fs2', label: 'Q2', group: '订阅', value: 51 },
    { id: 'fs3', label: 'Q3', group: '订阅', value: 58 },
    { id: 'fs4', label: 'Q4', group: '订阅', value: 66 },
    { id: 'fs5', label: 'Q1', group: '服务', value: 28 },
    { id: 'fs6', label: 'Q2', group: '服务', value: 31 },
    { id: 'fs7', label: 'Q3', group: '服务', value: 27 },
    { id: 'fs8', label: 'Q4', group: '服务', value: 25 },
    { id: 'fs9', label: 'Q1', group: '广告', value: 18 },
    { id: 'fs10', label: 'Q2', group: '广告', value: 14 },
    { id: 'fs11', label: 'Q3', group: '广告', value: 11 },
    { id: 'fs12', label: 'Q4', group: '广告', value: 9 },
  ],
    },
  },
  StageFlow: {
    file: 'stageFlow.json',
    data: {
  title: '付费转化阶段',
  items: [],
  graphData: {
    nodes: [
      { id: 'visit', label: '访问', value: 100 },
      { id: 'trial', label: '试用', value: 60 },
      { id: 'pay', label: '付费', value: 25 },
      { id: 'churn', label: '流失', value: 40 },
      { id: 'invite', label: '邀请', value: 12 },
    ],
    edges: [
      { from: 'visit', to: 'trial', value: 60 },
      { from: 'visit', to: 'churn', value: 40 },
      { from: 'trial', to: 'pay', value: 25 },
      { from: 'trial', to: 'churn', value: 15 },
      { from: 'trial', to: 'invite', value: 12 },
      { from: 'pay', to: 'invite', value: 8 },
    ],
  },
    },
  },
  RiverFlow: {
    file: 'riverFlow.json',
    data: {
  title: '流量来源随时间流动',
  items: [
    { id: 'rf1', label: '第1周', group: '自然', value: 30 },
    { id: 'rf2', label: '第2周', group: '自然', value: 36 },
    { id: 'rf3', label: '第3周', group: '自然', value: 42 },
    { id: 'rf4', label: '第4周', group: '自然', value: 38 },
    { id: 'rf5', label: '第1周', group: '投放', value: 40 },
    { id: 'rf6', label: '第2周', group: '投放', value: 34 },
    { id: 'rf7', label: '第3周', group: '投放', value: 28 },
    { id: 'rf8', label: '第4周', group: '投放', value: 22 },
    { id: 'rf9', label: '第1周', group: '私域', value: 12 },
    { id: 'rf10', label: '第2周', group: '私域', value: 18 },
    { id: 'rf11', label: '第3周', group: '私域', value: 26 },
    { id: 'rf12', label: '第4周', group: '私域', value: 33 },
  ],
    },
  },
  GradientFlow: {
    file: 'gradientFlow.json',
    data: {
  title: '能量传递路径',
  items: [],
  graphData: {
    nodes: [
      { id: 'raw', label: '原始流量', value: 100 },
      { id: 'sign', label: '识别', value: 62 },
      { id: 'tag', label: '打标', value: 48 },
      { id: 'act', label: '行动', value: 30 },
    ],
    edges: [
      { from: 'raw', to: 'sign', value: 62 },
      { from: 'raw', to: 'tag', value: 38 },
      { from: 'sign', to: 'tag', value: 48 },
      { from: 'sign', to: 'act', value: 14 },
      { from: 'tag', to: 'act', value: 30 },
    ],
  },
    },
  },
  SankeyCompare: {
    file: 'sankeyCompare.json',
    data: {
  title: '两条业务线流量对照',
  items: [],
  graphData: {
    nodes: [
      { id: 'a1', label: '线索', value: 100 },
      { id: 'a2', label: '商机', value: 60 },
      { id: 'a3', label: '成交', value: 25 },
      { id: 'b1', label: '访客', value: 80 },
      { id: 'b2', label: '试用', value: 45 },
      { id: 'b3', label: '续费', value: 20 },
    ],
    edges: [
      { from: 'a1', to: 'a2', value: 60 },
      { from: 'a2', to: 'a3', value: 25 },
      { from: 'b1', to: 'b2', value: 45 },
      { from: 'b2', to: 'b3', value: 20 },
    ],
  },
    },
  },
  FlowRibbon: {
    file: 'flowRibbon.json',
    data: {
  title: '城市人口迁移',
  items: [
    { id: 'fr1', label: '北京', group: '上海', value: 32 },
    { id: 'fr2', label: '北京', group: '深圳', value: 26 },
    { id: 'fr3', label: '北京', group: '成都', value: 18 },
    { id: 'fr4', label: '广州', group: '上海', value: 21 },
    { id: 'fr5', label: '广州', group: '深圳', value: 24 },
    { id: 'fr6', label: '成都', group: '深圳', value: 12 },
    { id: 'fr7', label: '成都', group: '上海', value: 9 },
  ],
    },
  },
  ArcFlow: {
    file: 'arcFlow.json',
    data: {
  title: '服务依赖关系',
  items: [],
  graphData: {
    nodes: [
      { id: 'web', label: '网关' },
      { id: 'auth', label: '鉴权' },
      { id: 'order', label: '订单' },
      { id: 'pay', label: '支付' },
      { id: 'stock', label: '库存' },
      { id: 'msg', label: '消息' },
    ],
    edges: [
      { from: 'web', to: 'auth', value: 30 },
      { from: 'web', to: 'order', value: 24 },
      { from: 'order', to: 'pay', value: 18 },
      { from: 'order', to: 'stock', value: 16 },
      { from: 'pay', to: 'msg', value: 12 },
      { from: 'stock', to: 'msg', value: 9 },
      { from: 'auth', to: 'order', value: 20 },
    ],
  },
    },
  },
  StreamGraph: {
    file: 'streamGraph.json',
    data: {
  title: '内容形态随时间变化',
  items: [
    { id: 'sg1', label: '1月', group: '长文', value: 40 },
    { id: 'sg2', label: '2月', group: '长文', value: 36 },
    { id: 'sg3', label: '3月', group: '长文', value: 31 },
    { id: 'sg4', label: '4月', group: '长文', value: 26 },
    { id: 'sg5', label: '1月', group: '短视频', value: 22 },
    { id: 'sg6', label: '2月', group: '短视频', value: 34 },
    { id: 'sg7', label: '3月', group: '短视频', value: 46 },
    { id: 'sg8', label: '4月', group: '短视频', value: 58 },
    { id: 'sg9', label: '1月', group: '直播', value: 8 },
    { id: 'sg10', label: '2月', group: '直播', value: 14 },
    { id: 'sg11', label: '3月', group: '直播', value: 21 },
    { id: 'sg12', label: '4月', group: '直播', value: 29 },
  ],
    },
  },
  TransitFlow: {
    file: 'transitFlow.json',
    data: {
  title: '地铁线路换乘',
  items: [
    { id: 'tf1', label: '1号线', group: '2号线', value: 34 },
    { id: 'tf2', label: '1号线', group: '4号线', value: 18 },
    { id: 'tf3', label: '2号线', group: '3号线', value: 26 },
    { id: 'tf4', label: '3号线', group: '4号线', value: 15 },
    { id: 'tf5', label: '4号线', group: '2号线', value: 12 },
    { id: 'tf6', label: '3号线', group: '1号线', value: 9 },
  ],
    },
  },
  WordCloud: {
    file: 'wordCloud.json',
    data: {
  title: '讨论热词',
  items: [
    { id: 'w1', label: '图表', value: 92 },
    { id: 'w2', label: '可视化', value: 78 },
    { id: 'w3', label: '设计', value: 66 },
    { id: 'w4', label: '效率', value: 58 },
    { id: 'w5', label: '汇报', value: 47 },
    { id: 'w6', label: '美观', value: 38 },
    { id: 'w7', label: '生成', value: 31 },
    { id: 'w8', label: '模板', value: 24 },
    { id: 'w9', label: '配色', value: 19 },
    { id: 'w10', label: '导出', value: 12 },
  ],
    },
  },
  TagCloud: {
    file: 'tagCloud.json',
    data: {
  title: '内容标签',
  items: [
    { id: 't1', label: '产品', group: '职能', value: 90 },
    { id: 't2', label: '研发', group: '职能', value: 82 },
    { id: 't3', label: '设计', group: '职能', value: 64 },
    { id: 't4', label: '运营', group: '职能', value: 52 },
    { id: 't5', label: '增长', group: '职能', value: 44 },
    { id: 't6', label: '入门', group: '难度', value: 86 },
    { id: 't7', label: '进阶', group: '难度', value: 61 },
    { id: 't8', label: '专家', group: '难度', value: 33 },
  ],
    },
  },
  KeywordMap: {
    file: 'keywordMap.json',
    data: {
  title: '主题关键词分布',
  items: [
    { id: 'k1', label: '转化', group: '增长', value: 88 },
    { id: 'k2', label: '留存', group: '增长', value: 72 },
    { id: 'k3', label: '拉新', group: '增长', value: 54 },
    { id: 'k4', label: '品牌', group: '品牌', value: 76 },
    { id: 'k5', label: '口碑', group: '品牌', value: 58 },
    { id: 'k6', label: '心智', group: '品牌', value: 41 },
    { id: 'k7', label: '性能', group: '产品', value: 82 },
    { id: 'k8', label: '稳定性', group: '产品', value: 69 },
    { id: 'k9', label: '成本', group: '产品', value: 45 },
  ],
    },
  },
  SentimentStrip: {
    file: 'sentimentStrip.json',
    data: {
  title: '各版本口碑评分',
  items: [
    { id: 's1', label: 'v1.0', value: 42 },
    { id: 's2', label: 'v1.1', value: 58 },
    { id: 's3', label: 'v1.2', value: -12 },
    { id: 's4', label: 'v2.0', value: 76 },
    { id: 's5', label: 'v2.1', value: 63 },
  ],
    },
  },
  TermCompare: {
    file: 'termCompare.json',
    data: {
  title: '品牌调性对照',
  items: [],
  tableData: {
    headers: ['维度', '品牌 A', '品牌 B'],
    rows: [
      ['专业', '85', '62'],
      ['亲和', '58', '88'],
      ['年轻', '72', '81'],
      ['可信', '90', '55'],
    ],
  },
    },
  },
  ConceptMap: {
    file: 'conceptMap.json',
    data: {
  title: '核心概念关系',
  items: [],
  graphData: {
    nodes: [
      { id: 'core', label: '智能绘图' },
      { id: 'n1', label: '自然语言' },
      { id: 'n2', label: '渲染引擎' },
      { id: 'n3', label: '图表类型' },
      { id: 'n4', label: '主题风格' },
      { id: 'n5', label: '导出格式' },
    ],
    edges: [
      { from: 'core', to: 'n1', value: 30 },
      { from: 'core', to: 'n2', value: 24 },
      { from: 'core', to: 'n3', value: 20 },
      { from: 'core', to: 'n4', value: 14 },
      { from: 'n2', to: 'n5', value: 10 },
      { from: 'n1', to: 'n3', value: 8 },
    ],
  },
    },
  },
  AffinityMap: {
    file: 'affinityMap.json',
    data: {
  title: '概念关联强度',
  items: [
    { id: 'a1', label: '设计', group: '设计', value: 100 },
    { id: 'a2', label: '设计', group: '工程', value: 62 },
    { id: 'a3', label: '设计', group: '增长', value: 41 },
    { id: 'a4', label: '工程', group: '设计', value: 58 },
    { id: 'a5', label: '工程', group: '工程', value: 100 },
    { id: 'a6', label: '工程', group: '增长', value: 36 },
    { id: 'a7', label: '增长', group: '设计', value: 44 },
    { id: 'a8', label: '增长', group: '工程', value: 33 },
    { id: 'a9', label: '增长', group: '增长', value: 100 },
  ],
    },
  },
  HighlightCard: {
    file: 'highlightCard.json',
    data: {
  title: '结论摘要',
  items: [
    { id: 'h1', label: '把结构化数据变成图表，思考与表达的中间成本可以再降一半。', description: '本季度产品复盘：图表能力上线后，方案评审平均准备时间从 3 天缩短到 0.5 天。' },
  ],
    },
  },
  NarrativeArc: {
    file: 'narrativeArc.json',
    data: {
  title: '用户旅程张力',
  items: [
    { id: 'n1', label: '察觉', value: 22 },
    { id: 'n2', label: '犹豫', value: 48 },
    { id: 'n3', label: '尝试', value: 66 },
    { id: 'n4', label: '挫败', value: 84 },
    { id: 'n5', label: '掌握', value: 38 },
  ],
    },
  },
  TopicDrift: {
    file: 'topicDrift.json',
    data: {
  title: '搜索热点更替',
  items: [
    { id: 'd1', label: '1月', group: '价格', value: 72 },
    { id: 'd2', label: '2月', group: '价格', value: 64 },
    { id: 'd3', label: '3月', group: '价格', value: 41 },
    { id: 'd4', label: '4月', group: '价格', value: 22 },
    { id: 'd5', label: '1月', group: '功能', value: 30 },
    { id: 'd6', label: '2月', group: '功能', value: 48 },
    { id: 'd7', label: '3月', group: '功能', value: 66 },
    { id: 'd8', label: '4月', group: '功能', value: 78 },
    { id: 'd9', label: '1月', group: '服务', value: 18 },
    { id: 'd10', label: '2月', group: '服务', value: 24 },
    { id: 'd11', label: '3月', group: '服务', value: 35 },
    { id: 'd12', label: '4月', group: '服务', value: 44 },
  ],
    },
  },
  RetentionCurve: {
    file: 'retentionCurve.json',
    data: {
  title: '各队列留存衰减',
  items: [
    { id: 'r1', label: '第1周', group: '一月队列', value: 100 },
    { id: 'r2', label: '第2周', group: '一月队列', value: 62 },
    { id: 'r3', label: '第3周', group: '一月队列', value: 48 },
    { id: 'r4', label: '第4周', group: '一月队列', value: 41 },
    { id: 'r5', label: '第5周', group: '一月队列', value: 37 },
    { id: 'r6', label: '第1周', group: '二月队列', value: 100 },
    { id: 'r7', label: '第2周', group: '二月队列', value: 68 },
    { id: 'r8', label: '第3周', group: '二月队列', value: 55 },
    { id: 'r9', label: '第4周', group: '二月队列', value: 49 },
    { id: 'r10', label: '第5周', group: '二月队列', value: 45 },
    { id: 'r11', label: '第1周', group: '三月队列', value: 100 },
    { id: 'r12', label: '第2周', group: '三月队列', value: 72 },
    { id: 'r13', label: '第3周', group: '三月队列', value: 61 },
    { id: 'r14', label: '第4周', group: '三月队列', value: 54 },
    { id: 'r15', label: '第5周', group: '三月队列', value: 51 },
  ],
    },
  },
  CohortCurve: {
    file: 'cohortCurve.json',
    data: {
  title: '同期群留存矩阵',
  items: [],
  tableData: {
    headers: ['队列', '第0周', '第1周', '第2周', '第3周'],
    rows: [
      ['一月队列', '100', '62', '48', '41'],
      ['二月队列', '100', '68', '55', '49'],
      ['三月队列', '100', '72', '61', '54'],
      ['四月队列', '100', '75', '66', '58'],
    ],
  },
    },
  },
  RevenueBridge: {
    file: 'revenueBridge.json',
    data: {
  title: '本期营收桥',
  items: [
    { id: 'b1', label: '期初', value: 1200 },
    { id: 'b2', label: '新增客户', value: 380 },
    { id: 'b3', label: '续费', value: 260 },
    { id: 'b4', label: '涨价', value: 90 },
    { id: 'b5', label: '退款', value: -70 },
    { id: 'b6', label: '流失', value: -110 },
    { id: 'b7', label: '期末', value: 1750 },
  ],
    },
  },
  FunnelCompare: {
    file: 'funnelCompare.json',
    data: {
  title: '两版落地页转化对照',
  items: [],
  tableData: {
    headers: ['环节', '版本 A', '版本 B'],
    rows: [
      ['访问', '12000', '12000'],
      ['浏览商品', '7200', '8100'],
      ['加入购物车', '3400', '4600'],
      ['提交订单', '2100', '3200'],
      ['完成支付', '1260', '2240'],
    ],
  },
    },
  },
  UnitEconomics: {
    file: 'unitEconomics.json',
    data: {
  title: '业务线单位经济',
  items: [],
  tableData: {
    headers: ['指标', '订阅业务', '广告业务'],
    rows: [
      ['LTV', '2680', '640'],
      ['CAC', '520', '180'],
      ['毛利', '1860', '420'],
      ['回本月数', '3.2', '1.8'],
    ],
  },
    },
  },
  PricingLadder: {
    file: 'pricingLadder.json',
    data: {
  title: '套餐价格梯度',
  items: [
    { id: 'p1', label: '免费版', value: 0 },
    { id: 'p2', label: '基础版', value: 99 },
    { id: 'p3', label: '专业版', value: 299 },
    { id: 'p4', label: '旗舰版', value: 899 },
  ],
    },
  },
  ChurnWaterfall: {
    file: 'churnWaterfall.json',
    data: {
  title: '用户流失拆解',
  items: [
    { id: 'c1', label: '期初用户', value: 10000 },
    { id: 'c2', label: '价格过高', value: 420 },
    { id: 'c3', label: '功能缺失', value: 310 },
    { id: 'c4', label: '稳定性', value: 180 },
    { id: 'c5', label: '竞品挖角', value: 260 },
    { id: 'c6', label: '其他', value: 130 },
    { id: 'c7', label: '留存用户', value: 8700 },
  ],
    },
  },
  GrowthStage: {
    file: 'growthStage.json',
    data: {
  title: '增长阶段与规模',
  items: [
    { id: 'g1', label: '种子期', value: 120 },
    { id: 'g2', label: '成长期', value: 860 },
    { id: 'g3', label: '扩张期', value: 2400 },
    { id: 'g4', label: '成熟期', value: 4600 },
    { id: 'g5', label: '稳定期', value: 6100 },
  ],
    },
  },
  MarketShare: {
    file: 'marketShare.json',
    data: {
  title: '市场份额格局',
  items: [
    { id: 'm1', label: '我们的品牌', value: 3200 },
    { id: 'm2', label: '竞品 A', value: 2400 },
    { id: 'm3', label: '竞品 B', value: 1500 },
    { id: 'm4', label: '竞品 C', value: 800 },
    { id: 'm5', label: '其他', value: 600 },
  ],
    },
  },
  KpiScorecard: {
    file: 'kpiScorecard.json',
    data: {
  title: '季度经营计分卡',
  items: [
    { id: 'k1', label: '营收', value: 92, secondary: 100, description: '目标 100 万' },
    { id: 'k2', label: '新签客户', value: 78, secondary: 100, description: '目标 120 家' },
    { id: 'k3', label: '续约率', value: 104, secondary: 100, description: '目标 95%' },
    { id: 'k4', label: '回款周期', value: 61, secondary: 100, description: '目标 60 天' },
  ],
    },
  },

  ClassDiagram: {
    file: 'classDiagram.json',
    data: {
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
          { from: 'item', to: 'money', label: '依赖' },
          { from: 'order', to: 'money', label: '依赖' },
        ],
      },
    },
  },

  ObjectDiagram: {
    file: 'objectDiagram.json',
    data: {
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
  },

  ComponentDiagram: {
    file: 'componentDiagram.json',
    data: {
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
  },

  DeploymentDiagram: {
    file: 'deploymentDiagram.json',
    data: {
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
          { from: 'bj', to: 'db', label: 'TCP' },
          { from: 'gz', to: 'db', label: 'TCP' },
        ],
      },
    },
  },

  PackageDiagram: {
    file: 'packageDiagram.json',
    data: {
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
  },

  ActivityDiagram: {
    file: 'activityDiagram.json',
    data: {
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
  },

  UseCaseDiagram: {
    file: 'useCaseDiagram.json',
    data: {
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
  },

  DataFlowDiagram: {
    file: 'dataFlowDiagram.json',
    data: {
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
  },

  C4ContextDiagram: {
    file: 'c4ContextDiagram.json',
    data: {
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
          { from: 'c', to: 's', label: '下载' },
          { from: 'tax', to: 's', label: '完税数据' },
          { from: 's', to: 'erp', label: 'PDF' },
        ],
      },
    },
  },

  BlockDiagram: {
    file: 'blockDiagram.json',
    data: {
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
  },

  BpmnFlow: {
    file: 'bpmnFlow.json',
    data:     {
          "title": "合同审批流程",
          "items": [
                {
                      "id": "start",
                      "group": "申请人",
                      "label": "提交申请"
                },
                {
                      "id": "fix",
                      "group": "申请人",
                      "label": "补充附件"
                },
                {
                      "id": "check",
                      "group": "受理岗",
                      "label": "材料齐全?"
                },
                {
                      "id": "accept",
                      "group": "受理岗",
                      "label": "受理登记"
                },
                {
                      "id": "approve",
                      "group": "审批经理",
                      "label": "经理审批"
                },
                {
                      "id": "end",
                      "group": "审批经理",
                      "label": "归档"
                }
          ]
    },
  },

  UserJourney: {
    file: 'userJourney.json',
    data:     {
          "title": "办税服务用户旅程",
          "items": [
                {
                      "id": "u1",
                      "group": "知晓",
                      "label": "刷到办税提醒",
                      "description": "短信触达",
                      "value": 78
                },
                {
                      "id": "u2",
                      "group": "知晓",
                      "label": "查看政策解读",
                      "description": "图文说明",
                      "value": 72
                },
                {
                      "id": "u3",
                      "group": "办理",
                      "label": "登录单一窗口",
                      "description": "单点登录",
                      "value": 55
                },
                {
                      "id": "u4",
                      "group": "办理",
                      "label": "填写申报信息",
                      "description": "字段较多",
                      "value": 38
                },
                {
                      "id": "u5",
                      "group": "获取",
                      "label": "下载版式税单",
                      "description": "一键下载",
                      "value": 82
                },
                {
                      "id": "u6",
                      "group": "获取",
                      "label": "打印与归档",
                      "description": "批量打印",
                      "value": 66
                }
          ]
    },
  },

  ServiceBlueprint: {
    file: 'serviceBlueprint.json',
    data:     {
          "title": "税单下载服务蓝图",
          "items": [
                {
                      "id": "b1",
                      "group": "触点",
                      "value": 1,
                      "label": "短信通知"
                },
                {
                      "id": "b2",
                      "group": "触点",
                      "value": 2,
                      "label": "门户入口"
                },
                {
                      "id": "b3",
                      "group": "触点",
                      "value": 3,
                      "label": "下载完成页"
                },
                {
                      "id": "b4",
                      "group": "服务行为",
                      "value": 1,
                      "label": "确认纳税人身份"
                },
                {
                      "id": "b5",
                      "group": "服务行为",
                      "value": 2,
                      "label": "校验完税数据"
                },
                {
                      "id": "b6",
                      "group": "服务行为",
                      "value": 3,
                      "label": "推送税单"
                },
                {
                      "id": "b7",
                      "group": "系统支持",
                      "value": 2,
                      "label": "税务数据中台"
                },
                {
                      "id": "b8",
                      "group": "系统支持",
                      "value": 3,
                      "label": "签章服务"
                }
          ]
    },
  },

  SipocDiagram: {
    file: 'sipocDiagram.json',
    data:     {
          "title": "税单打印 SIPOC",
          "items": [
                {
                      "id": "s1",
                      "group": "供应商",
                      "value": 1,
                      "label": "完税数据接口"
                },
                {
                      "id": "s2",
                      "group": "输入",
                      "value": 1,
                      "label": "纳税人识别号"
                },
                {
                      "id": "s3",
                      "group": "输入",
                      "value": 2,
                      "label": "完税明细"
                },
                {
                      "id": "s4",
                      "group": "过程",
                      "value": 1,
                      "label": "生成版式税单"
                },
                {
                      "id": "s5",
                      "group": "过程",
                      "value": 2,
                      "label": "电子签章"
                },
                {
                      "id": "s6",
                      "group": "输出",
                      "value": 1,
                      "label": "PDF 税单"
                },
                {
                      "id": "s7",
                      "group": "输出",
                      "value": 2,
                      "label": "XBRL 数据"
                },
                {
                      "id": "s8",
                      "group": "客户",
                      "value": 1,
                      "label": "企业办税员"
                }
          ]
    },
  },

  RaciMatrix: {
    file: 'raciMatrix.json',
    data:     {
          "title": "基线评审责任矩阵",
          "items": [
                {
                      "id": "r1",
                      "label": "价值边界定义",
                      "group": "业务负责人",
                      "description": "A"
                },
                {
                      "id": "r2",
                      "label": "价值边界定义",
                      "group": "架构师",
                      "description": "R"
                },
                {
                      "id": "r3",
                      "label": "价值边界定义",
                      "group": "开发",
                      "description": "C"
                },
                {
                      "id": "r4",
                      "label": "数据口径定稿",
                      "group": "业务负责人",
                      "description": "R"
                },
                {
                      "id": "r5",
                      "label": "数据口径定稿",
                      "group": "架构师",
                      "description": "A"
                },
                {
                      "id": "r6",
                      "label": "数据口径定稿",
                      "group": "测试",
                      "description": "I"
                },
                {
                      "id": "r7",
                      "label": "上线评审",
                      "group": "业务负责人",
                      "description": "C"
                },
                {
                      "id": "r8",
                      "label": "上线评审",
                      "group": "运维",
                      "description": "R"
                },
                {
                      "id": "r9",
                      "label": "上线评审",
                      "group": "架构师",
                      "description": "A"
                }
          ]
    },
  },

  ValueStreamMap: {
    file: 'valueStreamMap.json',
    data:     {
          "title": "税单交付价值流",
          "items": [
                {
                      "id": "v1",
                      "label": "完税数据到达",
                      "group": "等待",
                      "value": 6
                },
                {
                      "id": "v2",
                      "label": "税单生成",
                      "group": "加工",
                      "value": 2
                },
                {
                      "id": "v3",
                      "label": "电子签章",
                      "group": "加工",
                      "value": 3
                },
                {
                      "id": "v4",
                      "label": "待签队列",
                      "group": "库存",
                      "value": 12
                },
                {
                      "id": "v5",
                      "label": "推送下载",
                      "group": "加工",
                      "value": 1
                }
          ]
    },
  },

  BracketMap: {
    file: 'bracketMap.json',
    data:     {
          "title": "税单打印目标分解",
          "items": [
                {
                      "id": "g1",
                      "label": "一次办结"
                },
                {
                      "id": "m1",
                      "label": "减少提交次数",
                      "parentId": "g1"
                },
                {
                      "id": "m2",
                      "label": "缩短等待",
                      "parentId": "g1"
                },
                {
                      "id": "s1",
                      "label": "免重复录入",
                      "parentId": "m1"
                },
                {
                      "id": "s2",
                      "label": "预填历史信息",
                      "parentId": "m1"
                },
                {
                      "id": "s3",
                      "label": "签章异步化",
                      "parentId": "m2"
                }
          ]
    },
  },

  StoryBoard: {
    file: 'storyBoard.json',
    data:     {
          "title": "税单下载短片分镜",
          "items": [
                {
                      "id": "st1",
                      "value": 1,
                      "label": "清晨的办税大厅",
                      "description": "空镜：排队的人潮"
                },
                {
                      "id": "st2",
                      "value": 2,
                      "label": "手机上的一条提醒",
                      "description": "特写：短信界面"
                },
                {
                      "id": "st3",
                      "value": 3,
                      "label": "一键下载",
                      "description": "屏幕：下载进度"
                },
                {
                      "id": "st4",
                      "value": 4,
                      "label": "打印完成的税单",
                      "description": "特写：签章与二维码"
                }
          ]
    },
  },

  IntegrationPlan: {
    file: 'integrationPlan.json',
    data:     {
          "title": "系统集成排期",
          "items": [
                {
                      "id": "i1",
                      "group": "单一窗口",
                      "value": 1,
                      "label": "接口联调"
                },
                {
                      "id": "i2",
                      "group": "单一窗口",
                      "value": 2,
                      "label": "压测"
                },
                {
                      "id": "i3",
                      "group": "电子税务局",
                      "value": 2,
                      "label": "数据推送"
                },
                {
                      "id": "i4",
                      "group": "签章平台",
                      "value": 3,
                      "label": "签章对接"
                },
                {
                      "id": "i5",
                      "group": "签章平台",
                      "value": 4,
                      "label": "灰度切换"
                },
                {
                      "id": "i6",
                      "group": "税单平台",
                      "value": 4,
                      "label": "上线验收"
                }
          ]
    },
  },

  DecisionTable: {
    file: 'decisionTable.json',
    data:     {
          "title": "税单打印决策规则",
          "items": [],
          "tableData": {
                "headers": [
                      "完税状态",
                      "签章结果",
                      "单证类型",
                      "处置"
                ],
                "rows": [
                      [
                            "已完税",
                            "成功",
                            "一般纳税人",
                            "正常出件"
                      ],
                      [
                            "已完税",
                            "成功",
                            "小规模纳税人",
                            "正常出件"
                      ],
                      [
                            "未完税",
                            "—",
                            "任意",
                            "提示先完税"
                      ],
                      [
                            "已完税",
                            "失败",
                            "任意",
                            "先出 PDF 并挂起"
                      ]
                ]
          }
    },
  },
  ParallelCoordinates: {
    file: 'parallelCoordinates.json',
    data:     {
          "title": "供应商多维对比",
          "items": [],
          "tableData": {
                "headers": [
                      "价格",
                      "时效",
                      "品质",
                      "服务"
                ],
                "rows": [
                      [
                            "12",
                            "8",
                            "9",
                            "7"
                      ],
                      [
                            "15",
                            "6",
                            "8",
                            "9"
                      ],
                      [
                            "9",
                            "9",
                            "6",
                            "5"
                      ],
                      [
                            "14",
                            "7",
                            "7",
                            "8"
                      ],
                      [
                            "11",
                            "7",
                            "9",
                            "6"
                      ]
                ]
          }
    },
  },

  ParallelSets: {
    file: 'parallelSets.json',
    data:     {
          "title": "用户分群路径",
          "items": [],
          "tableData": {
                "headers": [
                      "渠道",
                      "设备",
                      "转化"
                ],
                "rows": [
                      [
                            "搜索",
                            "手机",
                            "高"
                      ],
                      [
                            "搜索",
                            "电脑",
                            "中"
                      ],
                      [
                            "推荐",
                            "手机",
                            "高"
                      ],
                      [
                            "推荐",
                            "手机",
                            "中"
                      ],
                      [
                            "广告",
                            "电脑",
                            "低"
                      ]
                ]
          }
    },
  },

  ScatterMatrix: {
    file: 'scatterMatrix.json',
    data:     {
          "title": "产品特征相关性",
          "items": [],
          "tableData": {
                "headers": [
                      "续航",
                      "重量",
                      "价格",
                      "评分"
                ],
                "rows": [
                      [
                            "12",
                            "1.2",
                            "3999",
                            "4.6"
                      ],
                      [
                            "10",
                            "1.6",
                            "2999",
                            "4.2"
                      ],
                      [
                            "16",
                            "1.4",
                            "4999",
                            "4.7"
                      ],
                      [
                            "8",
                            "1.1",
                            "1999",
                            "3.9"
                      ],
                      [
                            "14",
                            "1.8",
                            "4599",
                            "4.4"
                      ],
                      [
                            "11",
                            "1.3",
                            "3499",
                            "4.3"
                      ]
                ]
          }
    },
  },

  SmallMultiples: {
    file: 'smallMultiples.json',
    data:     {
          "title": "各大区销售对比",
          "items": [
                {
                      "id": "s1",
                      "group": "华东",
                      "label": "一季度",
                      "value": 82
                },
                {
                      "id": "s2",
                      "group": "华东",
                      "label": "二季度",
                      "value": 91
                },
                {
                      "id": "s3",
                      "group": "华东",
                      "label": "三季度",
                      "value": 74
                },
                {
                      "id": "s4",
                      "group": "华北",
                      "label": "一季度",
                      "value": 66
                },
                {
                      "id": "s5",
                      "group": "华北",
                      "label": "二季度",
                      "value": 72
                },
                {
                      "id": "s6",
                      "group": "华北",
                      "label": "三季度",
                      "value": 80
                },
                {
                      "id": "s7",
                      "group": "华南",
                      "label": "一季度",
                      "value": 55
                },
                {
                      "id": "s8",
                      "group": "华南",
                      "label": "二季度",
                      "value": 63
                },
                {
                      "id": "s9",
                      "group": "华南",
                      "label": "三季度",
                      "value": 58
                }
          ]
    },
  },

  TernaryPlot: {
    file: 'ternaryPlot.json',
    data:     {
          "title": "配方配比分析",
          "items": [
                {
                      "id": "t1",
                      "label": "方案 A",
                      "value": 60,
                      "secondary": 30,
                      "duration": 10
                },
                {
                      "id": "t2",
                      "label": "方案 B",
                      "value": 40,
                      "secondary": 40,
                      "duration": 20
                },
                {
                      "id": "t3",
                      "label": "方案 C",
                      "value": 50,
                      "secondary": 25,
                      "duration": 25
                },
                {
                      "id": "t4",
                      "label": "方案 D",
                      "value": 30,
                      "secondary": 50,
                      "duration": 20
                },
                {
                      "id": "t5",
                      "label": "方案 E",
                      "value": 45,
                      "secondary": 35,
                      "duration": 20
                }
          ]
    },
  },

  AndrewsPlot: {
    file: 'andrewsPlot.json',
    data:     {
          "title": "样本形状聚类",
          "items": [],
          "tableData": {
                "headers": [
                      "D1",
                      "D2",
                      "D3",
                      "D4"
                ],
                "rows": [
                      [
                            "3",
                            "5",
                            "2",
                            "8"
                      ],
                      [
                            "2",
                            "4",
                            "3",
                            "9"
                      ],
                      [
                            "8",
                            "2",
                            "7",
                            "1"
                      ],
                      [
                            "7",
                            "3",
                            "6",
                            "2"
                      ],
                      [
                            "5",
                            "5",
                            "5",
                            "5"
                      ]
                ]
          }
    },
  },

  GlyphPlot: {
    file: 'glyphPlot.json',
    data:     {
          "title": "样本星形分布",
          "items": [],
          "tableData": {
                "headers": [
                      "X",
                      "Y",
                      "规模",
                      "速度",
                      "成本"
                ],
                "rows": [
                      [
                            "2",
                            "8",
                            "6",
                            "3",
                            "7"
                      ],
                      [
                            "5",
                            "6",
                            "8",
                            "5",
                            "4"
                      ],
                      [
                            "8",
                            "3",
                            "4",
                            "8",
                            "6"
                      ],
                      [
                            "4",
                            "4",
                            "5",
                            "6",
                            "5"
                      ],
                      [
                            "7",
                            "7",
                            "7",
                            "2",
                            "3"
                      ]
                ]
          }
    },
  },

  Biplot: {
    file: 'biplot.json',
    data:     {
          "title": "主成分结构",
          "items": [
                {
                      "id": "b1",
                      "label": "样本 A",
                      "value": 0.6,
                      "secondary": -0.4
                },
                {
                      "id": "b2",
                      "label": "样本 B",
                      "value": -0.2,
                      "secondary": 0.7
                },
                {
                      "id": "b3",
                      "label": "样本 C",
                      "value": 0.1,
                      "secondary": 0.2
                },
                {
                      "id": "b4",
                      "label": "样本 D",
                      "value": -0.7,
                      "secondary": -0.5
                },
                {
                      "id": "b5",
                      "label": "样本 E",
                      "value": 0.4,
                      "secondary": 0.1
                }
          ]
    },
  },

  BubbleLegend: {
    file: 'bubbleLegend.json',
    data:     {
          "title": "城市规模图例",
          "items": [
                {
                      "id": "g1",
                      "label": "一线",
                      "value": 100
                },
                {
                      "id": "g2",
                      "label": "新一线",
                      "value": 60
                },
                {
                      "id": "g3",
                      "label": "二线",
                      "value": 30
                },
                {
                      "id": "g4",
                      "label": "其他",
                      "value": 10
                }
          ]
    },
  },

  ProfileChart: {
    file: 'profileChart.json',
    data:     {
          "title": "平台能力评估",
          "items": [
                {
                      "id": "p1",
                      "label": "性能",
                      "value": 86
                },
                {
                      "id": "p2",
                      "label": "稳定性",
                      "value": 92
                },
                {
                      "id": "p3",
                      "label": "易用性",
                      "value": 74
                },
                {
                      "id": "p4",
                      "label": "扩展性",
                      "value": 68
                },
                {
                      "id": "p5",
                      "label": "生态",
                      "value": 81
                },
                {
                      "id": "p6",
                      "label": "文档",
                      "value": 59
                }
          ]
    },
  },
  VolumeBars: {
    file: 'volumeBars.json',
    data:     {
          "title": "标的量价走势",
          "items": [
                {
                      "id": "d1",
                      "label": "3月",
                      "value": 120,
                      "secondary": 18.2
                },
                {
                      "id": "d2",
                      "label": "4月",
                      "value": 168,
                      "secondary": 19.4
                },
                {
                      "id": "d3",
                      "label": "5月",
                      "value": 96,
                      "secondary": 18.6
                },
                {
                      "id": "d4",
                      "label": "6月",
                      "value": 210,
                      "secondary": 21.3
                },
                {
                      "id": "d5",
                      "label": "7月",
                      "value": 186,
                      "secondary": 20.7
                },
                {
                      "id": "d6",
                      "label": "8月",
                      "value": 142,
                      "secondary": 19.8
                }
          ]
    },
  },

  DepthChart: {
    file: 'depthChart.json',
    data:     {
          "title": "盘口挂单深度",
          "items": [
                {
                      "id": "b1",
                      "group": "买盘",
                      "label": "18.0",
                      "value": 120
                },
                {
                      "id": "b2",
                      "group": "买盘",
                      "label": "18.1",
                      "value": 260
                },
                {
                      "id": "b3",
                      "group": "买盘",
                      "label": "18.2",
                      "value": 410
                },
                {
                      "id": "b4",
                      "group": "卖盘",
                      "label": "18.4",
                      "value": 180
                },
                {
                      "id": "b5",
                      "group": "卖盘",
                      "label": "18.5",
                      "value": 320
                },
                {
                      "id": "b6",
                      "group": "卖盘",
                      "label": "18.6",
                      "value": 520
                }
          ]
    },
  },

  EquityCurve: {
    file: 'equityCurve.json',
    data:     {
          "title": "组合净值走势",
          "items": [
                {
                      "id": "e1",
                      "label": "1月",
                      "value": 1
                },
                {
                      "id": "e2",
                      "label": "2月",
                      "value": 1.08
                },
                {
                      "id": "e3",
                      "label": "3月",
                      "value": 1.04
                },
                {
                      "id": "e4",
                      "label": "4月",
                      "value": 1.19
                },
                {
                      "id": "e5",
                      "label": "5月",
                      "value": 1.26
                },
                {
                      "id": "e6",
                      "label": "6月",
                      "value": 1.21
                },
                {
                      "id": "e7",
                      "label": "7月",
                      "value": 1.35
                }
          ]
    },
  },

  DrawdownCurve: {
    file: 'drawdownCurve.json',
    data:     {
          "title": "策略回撤",
          "items": [
                {
                      "id": "r1",
                      "label": "1月",
                      "value": 1
                },
                {
                      "id": "r2",
                      "label": "2月",
                      "value": 1.08
                },
                {
                      "id": "r3",
                      "label": "3月",
                      "value": 0.97
                },
                {
                      "id": "r4",
                      "label": "4月",
                      "value": 1.12
                },
                {
                      "id": "r5",
                      "label": "5月",
                      "value": 1.05
                },
                {
                      "id": "r6",
                      "label": "6月",
                      "value": 1.18
                },
                {
                      "id": "r7",
                      "label": "7月",
                      "value": 1.24
                }
          ]
    },
  },

  PayoffDiagram: {
    file: 'payoffDiagram.json',
    data:     {
          "title": "看涨期权收益结构",
          "items": [
                {
                      "id": "p1",
                      "label": "16",
                      "value": -200
                },
                {
                      "id": "p2",
                      "label": "18",
                      "value": -100
                },
                {
                      "id": "p3",
                      "label": "20",
                      "value": 0
                },
                {
                      "id": "p4",
                      "label": "22",
                      "value": 200
                },
                {
                      "id": "p5",
                      "label": "24",
                      "value": 400
                }
          ]
    },
  },

  ForecastBand: {
    file: 'forecastBand.json',
    data:     {
          "title": "未来季度需求预测",
          "items": [
                {
                      "id": "f1",
                      "label": "Q1",
                      "value": 120,
                      "secondary": 138,
                      "duration": 104
                },
                {
                      "id": "f2",
                      "label": "Q2",
                      "value": 145,
                      "secondary": 168,
                      "duration": 122
                },
                {
                      "id": "f3",
                      "label": "Q3",
                      "value": 168,
                      "secondary": 196,
                      "duration": 140
                },
                {
                      "id": "f4",
                      "label": "Q4",
                      "value": 152,
                      "secondary": 182,
                      "duration": 126
                }
          ]
    },
  },

  RiskReturnScatter: {
    file: 'riskReturnScatter.json',
    data:     {
          "title": "资产风险收益对比",
          "items": [
                {
                      "id": "a1",
                      "label": "股票型",
                      "value": 12.4,
                      "secondary": 18
                },
                {
                      "id": "a2",
                      "label": "债券型",
                      "value": 4.1,
                      "secondary": 6
                },
                {
                      "id": "a3",
                      "label": "货币型",
                      "value": 1.8,
                      "secondary": 1
                },
                {
                      "id": "a4",
                      "label": "商品型",
                      "value": 8.6,
                      "secondary": 15
                },
                {
                      "id": "a5",
                      "label": "混合型",
                      "value": 9.2,
                      "secondary": 11
                }
          ]
    },
  },

  PortfolioAllocation: {
    file: 'portfolioAllocation.json',
    data:     {
          "title": "资产配置方案",
          "items": [
                {
                      "id": "w1",
                      "label": "股票",
                      "value": 45
                },
                {
                      "id": "w2",
                      "label": "债券",
                      "value": 30
                },
                {
                      "id": "w3",
                      "label": "现金",
                      "value": 15
                },
                {
                      "id": "w4",
                      "label": "商品",
                      "value": 10
                }
          ]
    },
  },

  YieldCurve: {
    file: 'yieldCurve.json',
    data:     {
          "title": "国债收益率曲线",
          "items": [
                {
                      "id": "y1",
                      "label": "3月",
                      "value": 1.72
                },
                {
                      "id": "y2",
                      "label": "1年",
                      "value": 1.85
                },
                {
                      "id": "y3",
                      "label": "3年",
                      "value": 2.06
                },
                {
                      "id": "y4",
                      "label": "5年",
                      "value": 2.24
                },
                {
                      "id": "y5",
                      "label": "10年",
                      "value": 2.58
                }
          ]
    },
  },

  OrderBookDepth: {
    file: 'orderBookDepth.json',
    data:     {
          "title": "订单簿累计深度",
          "items": [
                {
                      "id": "o1",
                      "group": "买盘",
                      "label": "17.8",
                      "value": 240
                },
                {
                      "id": "o2",
                      "group": "买盘",
                      "label": "17.9",
                      "value": 380
                },
                {
                      "id": "o3",
                      "group": "买盘",
                      "label": "18.0",
                      "value": 610
                },
                {
                      "id": "o4",
                      "group": "卖盘",
                      "label": "18.0",
                      "value": 420
                },
                {
                      "id": "o5",
                      "group": "卖盘",
                      "label": "18.1",
                      "value": 560
                },
                {
                      "id": "o6",
                      "group": "卖盘",
                      "label": "18.2",
                      "value": 760
                }
          ]
    },
  },
  RouteMap: {
    file: 'routeMap.json',
    data:     {
          "title": "双线运营路线",
          "items": [
                {
                      "id": "r1",
                      "group": "1 号线",
                      "label": "西站",
                      "value": 1
                },
                {
                      "id": "r2",
                      "group": "1 号线",
                      "label": "会展中心",
                      "value": 2
                },
                {
                      "id": "r3",
                      "group": "1 号线",
                      "label": "中环",
                      "value": 3
                },
                {
                      "id": "r4",
                      "group": "1 号线",
                      "label": "东港",
                      "value": 4
                },
                {
                      "id": "r5",
                      "group": "2 号线",
                      "label": "南门",
                      "value": 1
                },
                {
                      "id": "r6",
                      "group": "2 号线",
                      "label": "体育中心",
                      "value": 2
                },
                {
                      "id": "r7",
                      "group": "2 号线",
                      "label": "北园",
                      "value": 3
                }
          ]
    },
  },

  ContourPlot: {
    file: 'contourPlot.json',
    data:     {
          "title": "地形等高线",
          "items": [
                {
                      "id": "c1",
                      "group": "主峰",
                      "label": "A 点",
                      "value": 880
                },
                {
                      "id": "c2",
                      "group": "主峰",
                      "label": "B 点",
                      "value": 620
                },
                {
                      "id": "c3",
                      "group": "副峰",
                      "label": "C 点",
                      "value": 540
                },
                {
                      "id": "c4",
                      "group": "副峰",
                      "label": "D 点",
                      "value": 380
                },
                {
                      "id": "c5",
                      "group": "副峰",
                      "label": "E 点",
                      "value": 260
                }
          ]
    },
  },

  TerrainProfile: {
    file: 'terrainProfile.json',
    data:     {
          "title": "线路纵断面",
          "items": [
                {
                      "id": "t1",
                      "label": "0km",
                      "value": 12
                },
                {
                      "id": "t2",
                      "label": "2km",
                      "value": 48
                },
                {
                      "id": "t3",
                      "label": "4km",
                      "value": 86
                },
                {
                      "id": "t4",
                      "label": "6km",
                      "value": 64
                },
                {
                      "id": "t5",
                      "label": "8km",
                      "value": 30
                },
                {
                      "id": "t6",
                      "label": "10km",
                      "value": 8
                }
          ]
    },
  },

  FlowMap: {
    file: 'flowMap.json',
    data:     {
          "title": "客流出向",
          "items": [
                {
                      "id": "f1",
                      "label": "华北",
                      "group": "华东",
                      "value": 320
                },
                {
                      "id": "f2",
                      "label": "华北",
                      "group": "华南",
                      "value": 180
                },
                {
                      "id": "f3",
                      "label": "华东",
                      "group": "西南",
                      "value": 210
                },
                {
                      "id": "f4",
                      "label": "华中",
                      "group": "华东",
                      "value": 150
                },
                {
                      "id": "f5",
                      "label": "华南",
                      "group": "华南",
                      "value": 90
                }
          ]
    },
  },

  CoverageMap: {
    file: 'coverageMap.json',
    data:     {
          "title": "网点服务覆盖",
          "items": [
                {
                      "id": "v1",
                      "group": "核心区",
                      "label": "核心",
                      "value": 92
                },
                {
                      "id": "v2",
                      "group": "覆盖区",
                      "label": "覆盖",
                      "value": 68
                },
                {
                      "id": "v3",
                      "group": "辐射区",
                      "label": "辐射",
                      "value": 35
                }
          ]
    },
  },

  FloorPlan: {
    file: 'floorPlan.json',
    data:     {
          "title": "一层平面布局",
          "items": [
                {
                      "id": "p1",
                      "group": "办公区",
                      "label": "大会议室",
                      "value": 60
                },
                {
                      "id": "p2",
                      "group": "办公区",
                      "label": "研发区",
                      "value": 90
                },
                {
                      "id": "p3",
                      "group": "办公区",
                      "label": "洽谈室",
                      "value": 25
                },
                {
                      "id": "p4",
                      "group": "服务区",
                      "label": "前台",
                      "value": 30
                },
                {
                      "id": "p5",
                      "group": "服务区",
                      "label": "休息区",
                      "value": 40
                }
          ]
    },
  },

  SitePlan: {
    file: 'sitePlan.json',
    data:     {
          "title": "配送站点布局",
          "items": [
                {
                      "id": "s1",
                      "group": "城北",
                      "label": "北苑站",
                      "value": 320
                },
                {
                      "id": "s2",
                      "group": "城北",
                      "label": "望京站",
                      "value": 180
                },
                {
                      "id": "s3",
                      "group": "城南",
                      "label": "亦庄站",
                      "value": 260
                },
                {
                      "id": "s4",
                      "group": "城南",
                      "label": "亦庄分站",
                      "value": 120
                }
          ]
    },
  },

  JourneyLine: {
    file: 'journeyLine.json',
    data:     {
          "title": "城际线路里程",
          "items": [
                {
                      "id": "j1",
                      "group": "G1 线",
                      "label": "起点站",
                      "value": 0
                },
                {
                      "id": "j2",
                      "group": "G1 线",
                      "label": "中间站",
                      "value": 58
                },
                {
                      "id": "j3",
                      "group": "G1 线",
                      "label": "终点站",
                      "value": 132
                },
                {
                      "id": "j4",
                      "group": "G2 线",
                      "label": "支线站",
                      "value": 0
                },
                {
                      "id": "j5",
                      "group": "G2 线",
                      "label": "支线终点",
                      "value": 74
                }
          ]
    },
  },

  ZoneChoropleth: {
    file: 'zoneChoropleth.json',
    data:     {
          "title": "片区指标分布",
          "items": [
                {
                      "id": "z1",
                      "group": "城东",
                      "label": "园区",
                      "value": 86
                },
                {
                      "id": "z2",
                      "group": "城西",
                      "label": "园区",
                      "value": 62
                },
                {
                      "id": "z3",
                      "group": "城南",
                      "label": "片区",
                      "value": 45
                },
                {
                      "id": "z4",
                      "group": "城北",
                      "label": "片区",
                      "value": 73
                },
                {
                      "id": "z5",
                      "group": "开发区",
                      "label": "园区",
                      "value": 91
                },
                {
                      "id": "z6",
                      "group": "老城区",
                      "label": "片区",
                      "value": 38
                }
          ]
    },
  },

  ElevationBand: {
    file: 'elevationBand.json',
    data:     {
          "title": "站点海拔分布",
          "items": [
                {
                      "id": "e1",
                      "group": "0-500m",
                      "label": "A",
                      "value": 120
                },
                {
                      "id": "e2",
                      "group": "0-500m",
                      "label": "B",
                      "value": 260
                },
                {
                      "id": "e3",
                      "group": "500-1000m",
                      "label": "C",
                      "value": 880
                },
                {
                      "id": "e4",
                      "group": "500-1000m",
                      "label": "D",
                      "value": 640
                },
                {
                      "id": "e5",
                      "group": "1000-1500m",
                      "label": "E",
                      "value": 1420
                },
                {
                      "id": "e6",
                      "group": "1000-1500m",
                      "label": "F",
                      "value": 1180
                },
                {
                      "id": "e7",
                      "group": "1500m+",
                      "label": "G",
                      "value": 1860
                }
          ]
    },
  },
  PipelineFlow: {
    file: 'pipelineFlow.json',
    data:     {
          "title": "发布流水线",
          "items": [
                {
                      "id": "p1",
                      "group": "构建",
                      "label": "单元测试",
                      "description": "2 分钟"
                },
                {
                      "id": "p2",
                      "group": "构建",
                      "label": "打包镜像",
                      "description": "5 分钟"
                },
                {
                      "id": "p3",
                      "group": "测试",
                      "label": "集成测试",
                      "description": "12 分钟"
                },
                {
                      "id": "p4",
                      "group": "测试",
                      "label": "安全扫描"
                },
                {
                      "id": "p5",
                      "group": "发布",
                      "label": "灰度发布",
                      "description": "10% 流量"
                },
                {
                      "id": "p6",
                      "group": "发布",
                      "label": "全量发布"
                }
          ]
    },
  },

  DeploymentTopology: {
    file: 'deploymentTopology.json',
    data:     {
          "title": "生产部署拓扑",
          "items": [],
          "graphData": {
                "nodes": [
                      {
                            "id": "gw",
                            "label": "网关",
                            "description": "限流 · 鉴权"
                      },
                      {
                            "id": "order",
                            "label": "订单服务",
                            "description": "下单 · 履约"
                      },
                      {
                            "id": "pay",
                            "label": "支付服务",
                            "description": "收单"
                      },
                      {
                            "id": "db",
                            "label": "数据库",
                            "description": "主备集群"
                      }
                ],
                "edges": [
                      {
                            "from": "gw",
                            "to": "order",
                            "label": "HTTPS"
                      },
                      {
                            "from": "gw",
                            "to": "pay",
                            "label": "HTTPS"
                      },
                      {
                            "from": "order",
                            "to": "db",
                            "label": "JDBC"
                      }
                ]
          }
    },
  },

  IncidentTimeline: {
    file: 'incidentTimeline.json',
    data:     {
          "title": "支付超时故障处置",
          "items": [
                {
                      "id": "i1",
                      "group": "发现",
                      "label": "告警触发",
                      "value": 0
                },
                {
                      "id": "i2",
                      "group": "发现",
                      "label": "值班确认",
                      "value": 8
                },
                {
                      "id": "i3",
                      "group": "定位",
                      "label": "连接池打满",
                      "value": 32
                },
                {
                      "id": "i4",
                      "group": "修复",
                      "label": "扩容实例",
                      "value": 58
                },
                {
                      "id": "i5",
                      "group": "修复",
                      "label": "恢复流量",
                      "value": 74
                },
                {
                      "id": "i6",
                      "group": "复盘",
                      "label": "改进项落地",
                      "value": 180
                }
          ]
    },
  },

  SloDashboard: {
    file: 'sloDashboard.json',
    data:     {
          "title": "核心服务 SLO",
          "items": [
                {
                      "id": "s1",
                      "label": "下单可用性",
                      "value": 99.95,
                      "description": "目标 99.9%"
                },
                {
                      "id": "s2",
                      "label": "支付成功率",
                      "value": 99.7,
                      "description": "目标 99.5%"
                },
                {
                      "id": "s3",
                      "label": "税单生成时延",
                      "value": 96.2,
                      "description": "目标 95%"
                }
          ]
    },
  },

  ErrorBudget: {
    file: 'errorBudget.json',
    data:     {
          "title": "错误预算余量",
          "items": [
                {
                      "id": "e1",
                      "label": "网关",
                      "value": 82
                },
                {
                      "id": "e2",
                      "label": "订单服务",
                      "value": 64
                },
                {
                      "id": "e3",
                      "label": "支付服务",
                      "value": 18
                },
                {
                      "id": "e4",
                      "label": "消息中心",
                      "value": 45
                }
          ]
    },
  },

  CapacityPlan: {
    file: 'capacityPlan.json',
    data:     {
          "title": "资源容量规划",
          "items": [
                {
                      "id": "c1",
                      "label": "应用实例",
                      "value": 24,
                      "secondary": 40
                },
                {
                      "id": "c2",
                      "label": "数据库分片",
                      "value": 8,
                      "secondary": 12
                },
                {
                      "id": "c3",
                      "label": "存储 TB",
                      "value": 180,
                      "secondary": 300
                },
                {
                      "id": "c4",
                      "label": "出口带宽 Gbps",
                      "value": 6,
                      "secondary": 10
                }
          ]
    },
  },

  ServiceMesh: {
    file: 'serviceMesh.json',
    data:     {
          "title": "微服务调用拓扑",
          "items": [],
          "graphData": {
                "nodes": [
                      {
                            "id": "gw",
                            "label": "网关"
                      },
                      {
                            "id": "a",
                            "label": "认证"
                      },
                      {
                            "id": "b",
                            "label": "订单"
                      },
                      {
                            "id": "c",
                            "label": "库存"
                      },
                      {
                            "id": "d",
                            "label": "结算"
                      }
                ],
                "edges": [
                      {
                            "from": "gw",
                            "to": "a",
                            "label": "gRPC"
                      },
                      {
                            "from": "gw",
                            "to": "b",
                            "label": "gRPC"
                      },
                      {
                            "from": "b",
                            "to": "c",
                            "label": "gRPC"
                      },
                      {
                            "from": "b",
                            "to": "d",
                            "label": "gRPC"
                      },
                      {
                            "from": "d",
                            "to": "c",
                            "label": "gRPC"
                      }
                ]
          }
    },
  },

  EnvMatrix: {
    file: 'envMatrix.json',
    data:     {
          "title": "多环境版本分布",
          "items": [
                {
                      "id": "v1",
                      "group": "生产",
                      "label": "网关",
                      "value": 3
                },
                {
                      "id": "v2",
                      "group": "生产",
                      "label": "订单服务",
                      "value": 3
                },
                {
                      "id": "v3",
                      "group": "预发",
                      "label": "网关",
                      "value": 3
                },
                {
                      "id": "v4",
                      "group": "预发",
                      "label": "订单服务",
                      "value": 4
                },
                {
                      "id": "v5",
                      "group": "测试",
                      "label": "网关",
                      "value": 5
                },
                {
                      "id": "v6",
                      "group": "测试",
                      "label": "订单服务",
                      "value": 5
                }
          ]
    },
  },

  ChangeHeatmap: {
    file: 'changeHeatmap.json',
    data:     {
          "title": "变更密度分布",
          "items": [
                {
                      "id": "h1",
                      "group": "网关",
                      "label": "周一",
                      "value": 3
                },
                {
                      "id": "h2",
                      "group": "网关",
                      "label": "周三",
                      "value": 6
                },
                {
                      "id": "h3",
                      "group": "订单服务",
                      "label": "周一",
                      "value": 1
                },
                {
                      "id": "h4",
                      "group": "订单服务",
                      "label": "周三",
                      "value": 2
                },
                {
                      "id": "h5",
                      "group": "支付服务",
                      "label": "周一",
                      "value": 4
                },
                {
                      "id": "h6",
                      "group": "支付服务",
                      "label": "周三",
                      "value": 8
                }
          ]
    },
  },

  DependencyDepth: {
    file: 'dependencyDepth.json',
    data:     {
          "title": "组件依赖分层",
          "items": [
                {
                      "id": "d1",
                      "label": "接入层",
                      "value": 0
                },
                {
                      "id": "d2",
                      "label": "应用层",
                      "value": 1
                },
                {
                      "id": "d3",
                      "label": "领域层",
                      "value": 2
                },
                {
                      "id": "d4",
                      "label": "数据层",
                      "value": 3
                }
          ]
    },
  },
  GitGraph: {
    file: 'gitGraph.json',
    data:     {
          "title": "主干与特性分支",
          "items": [],
          "graphData": {
                "nodes": [
                      {
                            "id": "c1",
                            "label": "init",
                            "description": "main"
                      },
                      {
                            "id": "c2",
                            "label": "feat scaffold",
                            "description": "feature/tax"
                      },
                      {
                            "id": "c3",
                            "label": "feat print",
                            "description": "feature/tax"
                      },
                      {
                            "id": "c4",
                            "label": "merge",
                            "description": "main"
                      }
                ],
                "edges": [
                      {
                            "from": "c1",
                            "to": "c2"
                      },
                      {
                            "from": "c2",
                            "to": "c3"
                      },
                      {
                            "from": "c3",
                            "to": "c4"
                      }
                ]
          }
    },
  },

  ReleaseTrain: {
    file: 'releaseTrain.json',
    data:     {
          "title": "双周发布列车",
          "items": [
                {
                      "id": "t1",
                      "group": "2024-06 车",
                      "label": "税单模板"
                },
                {
                      "id": "t2",
                      "group": "2024-06 车",
                      "label": "签章接口"
                },
                {
                      "id": "t3",
                      "group": "2024-07 车",
                      "label": "批量打印"
                }
          ]
    },
  },

  FeatureFlags: {
    file: 'featureFlags.json',
    data:     {
          "title": "特性开关状态",
          "items": [
                {
                      "id": "f1",
                      "label": "新版税单下载",
                      "description": "灰度 20%",
                      "value": 0.5
                },
                {
                      "id": "f2",
                      "label": "批量打印入口",
                      "description": "全量",
                      "value": 1
                },
                {
                      "id": "f3",
                      "label": "旧版 XBRL",
                      "description": "待下线",
                      "value": 0
                },
                {
                      "id": "f4",
                      "label": "双中心切换",
                      "description": "预发验证",
                      "value": 0.5
                }
          ]
    },
  },

  ChangelogTimeline: {
    file: 'changelogTimeline.json',
    data:     {
          "title": "版本变更记录",
          "items": [
                {
                      "id": "l1",
                      "group": "v2.1",
                      "label": "新增批量打印"
                },
                {
                      "id": "l2",
                      "group": "v2.1",
                      "label": "优化税单生成时延"
                },
                {
                      "id": "l3",
                      "group": "v2.0",
                      "label": "支持版式模板配置"
                },
                {
                      "id": "l4",
                      "group": "v2.0",
                      "label": "XBRL 推送改造"
                }
          ]
    },
  },

  CodeCoverage: {
    file: 'codeCoverage.json',
    data:     {
          "title": "核心模块覆盖率",
          "items": [
                {
                      "id": "c1",
                      "group": "core",
                      "label": "订单",
                      "value": 86
                },
                {
                      "id": "c2",
                      "group": "core",
                      "label": "支付",
                      "value": 72
                },
                {
                      "id": "c3",
                      "group": "web",
                      "label": "订单",
                      "value": 54
                },
                {
                      "id": "c4",
                      "group": "web",
                      "label": "支付",
                      "value": 41
                },
                {
                      "id": "c5",
                      "group": "data",
                      "label": "订单",
                      "value": 93
                },
                {
                      "id": "c6",
                      "group": "data",
                      "label": "支付",
                      "value": 88
                }
          ]
    },
  },

  ApiDependency: {
    file: 'apiDependency.json',
    data:     {
          "title": "服务接口调用",
          "items": [
                {
                      "id": "a1",
                      "label": "订单服务",
                      "group": "用户中心",
                      "value": 12
                },
                {
                      "id": "a2",
                      "label": "订单服务",
                      "group": "支付中心",
                      "value": 8
                },
                {
                      "id": "a3",
                      "label": "报表服务",
                      "group": "订单服务",
                      "value": 5
                },
                {
                      "id": "a4",
                      "label": "报表服务",
                      "group": "用户中心",
                      "value": 3
                }
          ]
    },
  },

  TechDebtMap: {
    file: 'techDebtMap.json',
    data:     {
          "title": "技术债分布",
          "items": [
                {
                      "id": "d1",
                      "group": "核心域",
                      "label": "遗留单点",
                      "value": 120,
                      "secondary": 5
                },
                {
                      "id": "d2",
                      "group": "核心域",
                      "label": "旧式 DAO",
                      "value": 60,
                      "secondary": 3
                },
                {
                      "id": "d3",
                      "group": "接入层",
                      "label": "硬编码配置",
                      "value": 30,
                      "secondary": 2
                },
                {
                      "id": "d4",
                      "group": "接入层",
                      "label": "日志缺失",
                      "value": 12,
                      "secondary": 1
                }
          ]
    },
  },

  MigrationPlan: {
    file: 'migrationPlan.json',
    data:     {
          "title": "双中心迁移路线",
          "items": [
                {
                      "id": "m1",
                      "group": "一期：评估",
                      "label": "存量盘点"
                },
                {
                      "id": "m2",
                      "group": "一期：评估",
                      "label": "容量测算"
                },
                {
                      "id": "m3",
                      "group": "二期：改造",
                      "label": "应用双活改造"
                },
                {
                      "id": "m4",
                      "group": "二期：改造",
                      "label": "数据分片"
                },
                {
                      "id": "m5",
                      "group": "三期：切换",
                      "label": "灰度切流"
                }
          ]
    },
  },

  PerfBudget: {
    file: 'perfBudget.json',
    data:     {
          "title": "核心接口耗时预算",
          "items": [
                {
                      "id": "p1",
                      "label": "税单生成",
                      "value": 820,
                      "secondary": 1000
                },
                {
                      "id": "p2",
                      "label": "电子签章",
                      "value": 640,
                      "secondary": 500
                },
                {
                      "id": "p3",
                      "label": "批量下载",
                      "value": 1200,
                      "secondary": 1500
                },
                {
                      "id": "p4",
                      "label": "验真查询",
                      "value": 180,
                      "secondary": 300
                }
          ]
    },
  },

  TestPyramid: {
    file: 'testPyramid.json',
    data:     {
          "title": "自动化用例分布",
          "items": [
                {
                      "id": "u1",
                      "group": "单元测试",
                      "label": "单测"
                },
                {
                      "id": "u2",
                      "group": "单元测试",
                      "label": "单测"
                },
                {
                      "id": "u3",
                      "group": "单元测试",
                      "label": "单测"
                },
                {
                      "id": "u4",
                      "group": "集成测试",
                      "label": "集成"
                },
                {
                      "id": "u5",
                      "group": "集成测试",
                      "label": "集成"
                },
                {
                      "id": "u6",
                      "group": "端到端测试",
                      "label": "E2E"
                }
          ]
    },
  },
  SleepStages: {
    file: 'sleepStages.json',
    data: {
      "title": "夜间睡眠结构",
      "items": [
        {
          "id": "s1",
          "group": "10 月 11 日",
          "label": "深睡",
          "value": 95
        },
        {
          "id": "s2",
          "group": "10 月 11 日",
          "label": "浅睡",
          "value": 240
        },
        {
          "id": "s3",
          "group": "10 月 11 日",
          "label": "REM",
          "value": 110
        },
        {
          "id": "s4",
          "group": "10 月 11 日",
          "label": "清醒",
          "value": 25
        },
        {
          "id": "s5",
          "group": "10 月 12 日",
          "label": "深睡",
          "value": 78
        },
        {
          "id": "s6",
          "group": "10 月 12 日",
          "label": "浅睡",
          "value": 265
        },
        {
          "id": "s7",
          "group": "10 月 12 日",
          "label": "REM",
          "value": 96
        },
        {
          "id": "s8",
          "group": "10 月 12 日",
          "label": "清醒",
          "value": 41
        }
      ]
    },
  },
  VitalsPanel: {
    file: 'vitalsPanel.json',
    data: {
      "title": "每日体征记录",
      "items": [
        {
          "id": "v1",
          "label": "体温",
          "value": 36.8,
          "secondary": 36.1,
          "duration": 37.2,
          "description": "°C"
        },
        {
          "id": "v2",
          "label": "收缩压",
          "value": 138,
          "secondary": 90,
          "duration": 130,
          "description": "mmHg"
        },
        {
          "id": "v3",
          "label": "舒张压",
          "value": 86,
          "secondary": 60,
          "duration": 85,
          "description": "mmHg"
        },
        {
          "id": "v4",
          "label": "血氧饱和度",
          "value": 96,
          "secondary": 95,
          "duration": 100,
          "description": "%"
        },
        {
          "id": "v5",
          "label": "静息心率",
          "value": 78,
          "secondary": 60,
          "duration": 100,
          "description": "次/分"
        },
        {
          "id": "v6",
          "label": "空腹血糖",
          "value": 6.4,
          "secondary": 3.9,
          "duration": 6.1,
          "description": "mmol/L"
        }
      ]
    },
  },
  GlucoseCurve: {
    file: 'glucoseCurve.json',
    data: {
      "title": "一日血糖波动",
      "items": [
        {
          "id": "g1",
          "label": "06:00",
          "value": 5.2,
          "secondary": 10,
          "duration": 4
        },
        {
          "id": "g2",
          "label": "08:00",
          "value": 7.4,
          "secondary": 10,
          "duration": 4
        },
        {
          "id": "g3",
          "label": "10:00",
          "value": 6.1,
          "secondary": 10,
          "duration": 4
        },
        {
          "id": "g4",
          "label": "12:00",
          "value": 8.3,
          "secondary": 10,
          "duration": 4
        },
        {
          "id": "g5",
          "label": "14:00",
          "value": 5.8,
          "secondary": 10,
          "duration": 4
        },
        {
          "id": "g6",
          "label": "18:00",
          "value": 7.9,
          "secondary": 10,
          "duration": 4
        },
        {
          "id": "g7",
          "label": "21:00",
          "value": 6.6,
          "secondary": 10,
          "duration": 4
        }
      ]
    },
  },
  HeartRateZones: {
    file: 'heartRateZones.json',
    data: {
      "title": "训练心率区间",
      "items": [
        {
          "id": "h1",
          "label": "热身",
          "value": 12,
          "secondary": 95,
          "duration": 120
        },
        {
          "id": "h2",
          "label": "燃脂",
          "value": 28,
          "secondary": 120,
          "duration": 140
        },
        {
          "id": "h3",
          "label": "有氧耐力",
          "value": 36,
          "secondary": 140,
          "duration": 160
        },
        {
          "id": "h4",
          "label": "无氧乳酸",
          "value": 18,
          "secondary": 160,
          "duration": 175
        },
        {
          "id": "h5",
          "label": "极限",
          "value": 6,
          "secondary": 175,
          "duration": 195
        }
      ]
    },
  },
  MedicationSchedule: {
    file: 'medicationSchedule.json',
    data: {
      "title": "每日用药安排",
      "items": [
        {
          "id": "m1",
          "group": "早餐前",
          "label": "二甲双胍",
          "description": "0.5 g"
        },
        {
          "id": "m2",
          "group": "早餐前",
          "label": "格列美脲",
          "description": "2 mg"
        },
        {
          "id": "m3",
          "group": "午餐后",
          "label": "阿卡波糖",
          "description": "50 mg"
        },
        {
          "id": "m4",
          "group": "晚餐后",
          "label": "二甲双胍",
          "description": "0.5 g"
        },
        {
          "id": "m5",
          "group": "睡前",
          "label": "胰岛素",
          "description": "10 单位"
        }
      ]
    },
  },
  SymptomsHeatmap: {
    file: 'symptomsHeatmap.json',
    data: {
      "title": "症状部位分布",
      "items": [
        {
          "id": "y1",
          "group": "头痛",
          "label": "头部",
          "value": 8
        },
        {
          "id": "y2",
          "group": "头痛",
          "label": "颈部",
          "value": 4
        },
        {
          "id": "y3",
          "group": "乏力",
          "label": "头部",
          "value": 3
        },
        {
          "id": "y4",
          "group": "乏力",
          "label": "腰部",
          "value": 6
        },
        {
          "id": "y5",
          "group": "咳嗽",
          "label": "胸部",
          "value": 7
        },
        {
          "id": "y6",
          "group": "咳嗽",
          "label": "咽喉",
          "value": 5
        }
      ]
    },
  },
  GrowthCurve: {
    file: 'growthCurve.json',
    data: {
      "title": "儿童身高追踪",
      "items": [
        {
          "id": "c1",
          "group": "男童身高",
          "label": "3 岁",
          "value": 96
        },
        {
          "id": "c2",
          "group": "男童身高",
          "label": "4 岁",
          "value": 103
        },
        {
          "id": "c3",
          "group": "男童身高",
          "label": "5 岁",
          "value": 110
        },
        {
          "id": "c4",
          "group": "男童身高",
          "label": "6 岁",
          "value": 116
        },
        {
          "id": "c5",
          "group": "女童身高",
          "label": "3 岁",
          "value": 95
        },
        {
          "id": "c6",
          "group": "女童身高",
          "label": "4 岁",
          "value": 102
        },
        {
          "id": "c7",
          "group": "女童身高",
          "label": "5 岁",
          "value": 108
        },
        {
          "id": "c8",
          "group": "女童身高",
          "label": "6 岁",
          "value": 114
        }
      ]
    },
  },
  DosageTimeline: {
    file: 'dosageTimeline.json',
    data: {
      "title": "激素剂量滴定",
      "items": [
        {
          "id": "t1",
          "label": "第 1 周",
          "value": 20,
          "secondary": 30,
          "duration": 10
        },
        {
          "id": "t2",
          "label": "第 2 周",
          "value": 30,
          "secondary": 30,
          "duration": 10
        },
        {
          "id": "t3",
          "label": "第 3 周",
          "value": 25,
          "secondary": 30,
          "duration": 10
        },
        {
          "id": "t4",
          "label": "第 4 周",
          "value": 15,
          "secondary": 30,
          "duration": 10
        },
        {
          "id": "t5",
          "label": "第 5 周",
          "value": 10,
          "secondary": 30,
          "duration": 10
        }
      ]
    },
  },
  RecoveryPath: {
    file: 'recoveryPath.json',
    data: {
      "title": "术后康复路径",
      "items": [
        {
          "id": "r1",
          "group": "一阶段：卧床",
          "label": "伤口护理",
          "description": "每日换药",
          "value": 90
        },
        {
          "id": "r2",
          "group": "一阶段：卧床",
          "label": "镇痛管理",
          "description": "按需给药",
          "value": 75
        },
        {
          "id": "r3",
          "group": "二阶段：下床",
          "label": "床边站立",
          "description": "扶助训练",
          "value": 40
        },
        {
          "id": "r4",
          "group": "三阶段：步行",
          "label": "走廊步行",
          "description": "每日两次",
          "value": 15
        }
      ]
    },
  },
  LabRanges: {
    file: 'labRanges.json',
    data: {
      "title": "生化检验结果",
      "items": [
        {
          "id": "l1",
          "label": "谷丙转氨酶",
          "value": 68,
          "secondary": 9,
          "duration": 50
        },
        {
          "id": "l2",
          "label": "肌酐",
          "value": 96,
          "secondary": 57,
          "duration": 111
        },
        {
          "id": "l3",
          "label": "尿酸",
          "value": 410,
          "secondary": 208,
          "duration": 428
        },
        {
          "id": "l4",
          "label": "总胆固醇",
          "value": 4.6,
          "secondary": 2.8,
          "duration": 5.2
        },
        {
          "id": "l5",
          "label": "甘油三酯",
          "value": 2.9,
          "secondary": 0.45,
          "duration": 1.7
        }
      ]
    },
  },

  SkillTree: {
    file: 'skillTree.json',
    data: {
      "title": "数据分析技能树",
      "items": [
        {
          "id": "root",
          "label": "数据分析",
          "value": 60
        },
        {
          "id": "math",
          "label": "数学基础",
          "parentId": "root",
          "value": 45
        },
        {
          "id": "stats",
          "label": "统计学",
          "parentId": "math",
          "value": 52
        },
        {
          "id": "linear",
          "label": "线性代数",
          "parentId": "math",
          "value": 30
        },
        {
          "id": "tool",
          "label": "工具链",
          "parentId": "root",
          "value": 72
        },
        {
          "id": "sql",
          "label": "SQL",
          "parentId": "tool",
          "value": 85
        },
        {
          "id": "python",
          "label": "Python",
          "parentId": "tool",
          "value": 78
        },
        {
          "id": "viz",
          "label": "可视化",
          "parentId": "tool",
          "value": 55
        }
      ]
    },
  },
  LearningPath: {
    file: 'learningPath.json',
    data: {
      "title": "数据分析入门路径",
      "items": [
        {
          "id": "p1",
          "label": "打基础",
          "description": "统计与表格思维"
        },
        {
          "id": "p2",
          "label": "学工具",
          "description": "SQL 与电子表格"
        },
        {
          "id": "p3",
          "label": "做项目",
          "description": "完整分析一个业务问题"
        },
        {
          "id": "p4",
          "label": "练表达",
          "description": "图表与汇报叙事"
        },
        {
          "id": "p5",
          "label": "入圈子",
          "description": "复盘与同行反馈"
        }
      ]
    },
  },
  GradeDistribution: {
    file: 'gradeDistribution.json',
    data: {
      "title": "期中考试成绩分布",
      "items": [
        {
          "id": "d1",
          "label": "<60",
          "value": 6,
          "description": "待及格"
        },
        {
          "id": "d2",
          "label": "60-69",
          "value": 11,
          "description": "及格"
        },
        {
          "id": "d3",
          "label": "70-79",
          "value": 17,
          "description": "中等"
        },
        {
          "id": "d4",
          "label": "80-89",
          "value": 14,
          "description": "良好"
        },
        {
          "id": "d5",
          "label": "90+",
          "value": 7,
          "description": "优秀"
        }
      ]
    },
  },
  CompetencyMatrix: {
    file: 'competencyMatrix.json',
    data: {
      "title": "团队能力矩阵",
      "items": [
        {
          "id": "c1",
          "group": "小陈",
          "label": "需求分析",
          "value": 3
        },
        {
          "id": "c2",
          "group": "小陈",
          "label": "数据建模",
          "value": 2
        },
        {
          "id": "c3",
          "group": "小陈",
          "label": "可视化",
          "value": 1
        },
        {
          "id": "c4",
          "group": "小林",
          "label": "需求分析",
          "value": 2
        },
        {
          "id": "c5",
          "group": "小林",
          "label": "数据建模",
          "value": 3
        },
        {
          "id": "c6",
          "group": "小林",
          "label": "可视化",
          "value": 2
        },
        {
          "id": "c7",
          "group": "小周",
          "label": "需求分析",
          "value": 1
        },
        {
          "id": "c8",
          "group": "小周",
          "label": "数据建模",
          "value": 2
        },
        {
          "id": "c9",
          "group": "小周",
          "label": "可视化",
          "value": 3
        }
      ]
    },
  },
  CurriculumMap: {
    file: 'curriculumMap.json',
    data: {
      "title": "秋季学期课程地图",
      "items": [
        {
          "id": "k1",
          "group": "第 1 学期",
          "label": "程序设计基础",
          "description": "C 语言入门",
          "value": 4
        },
        {
          "id": "k2",
          "group": "第 1 学期",
          "label": "高等数学",
          "description": "微积分",
          "value": 5
        },
        {
          "id": "k3",
          "group": "第 2 学期",
          "label": "数据结构",
          "description": "线性表与树",
          "value": 4
        },
        {
          "id": "k4",
          "group": "第 2 学期",
          "label": "离散数学",
          "description": "逻辑与图论",
          "value": 3
        },
        {
          "id": "k5",
          "group": "第 3 学期",
          "label": "操作系统",
          "description": "进程与内存",
          "value": 5
        }
      ]
    },
  },
  StudyPlan: {
    file: 'studyPlan.json',
    data: {
      "title": "期末复习周计划",
      "items": [
        {
          "id": "w1",
          "label": "高数复习",
          "value": 1,
          "duration": 2,
          "group": "数学",
          "description": "极限与导数"
        },
        {
          "id": "w2",
          "label": "英语真题",
          "value": 2,
          "duration": 3,
          "group": "英语"
        },
        {
          "id": "w3",
          "label": "数据结构",
          "value": 3,
          "duration": 2,
          "group": "专业课",
          "description": "树与图"
        },
        {
          "id": "w4",
          "label": "政治梳理",
          "value": 4,
          "duration": 2,
          "group": "政治"
        },
        {
          "id": "w5",
          "label": "模拟考试",
          "value": 5,
          "duration": 1,
          "group": "专业课"
        }
      ]
    },
  },
  ExamScorecard: {
    file: 'examScorecard.json',
    data: {
      "title": "期末成绩单",
      "items": [
        {
          "id": "e1",
          "label": "语文",
          "value": 112,
          "secondary": 150,
          "description": "良好"
        },
        {
          "id": "e2",
          "label": "数学",
          "value": 138,
          "secondary": 150,
          "description": "优秀"
        },
        {
          "id": "e3",
          "label": "英语",
          "value": 121,
          "secondary": 150,
          "description": "良好"
        },
        {
          "id": "e4",
          "label": "物理",
          "value": 86,
          "secondary": 100,
          "description": "优秀"
        },
        {
          "id": "e5",
          "label": "化学",
          "value": 74,
          "secondary": 100,
          "description": "中等"
        }
      ]
    },
  },
  ConceptLadder: {
    file: 'conceptLadder.json',
    data: {
      "title": "机器学习概念阶梯",
      "items": [
        {
          "id": "x1",
          "label": "数据与特征",
          "description": "把问题变成表格",
          "value": 1
        },
        {
          "id": "x2",
          "label": "线性回归",
          "description": "最小化误差的直线",
          "value": 2
        },
        {
          "id": "x3",
          "label": "过拟合",
          "description": "训练好测试差",
          "value": 3
        },
        {
          "id": "x4",
          "label": "神经网络",
          "description": "层层变换的特征",
          "value": 4
        },
        {
          "id": "x5",
          "label": "泛化与评估",
          "description": "交叉验证",
          "value": 5
        }
      ]
    },
  },
  ProgressReport: {
    file: 'progressReport.json',
    data: {
      "title": "学期学习进度",
      "items": [
        {
          "id": "g1",
          "label": "数学",
          "value": 82,
          "secondary": 90
        },
        {
          "id": "g2",
          "label": "英语",
          "value": 64,
          "secondary": 70
        },
        {
          "id": "g3",
          "label": "物理",
          "value": 91,
          "secondary": 85
        },
        {
          "id": "g4",
          "label": "化学",
          "value": 55,
          "secondary": 80
        },
        {
          "id": "g5",
          "label": "信息技术",
          "value": 100,
          "secondary": 95
        }
      ]
    },
  },
  PeerCompare: {
    file: 'peerCompare.json',
    data: {
      "title": "小组成绩对比",
      "items": [
        {
          "id": "t1",
          "group": "小陈",
          "label": "数学",
          "value": 88
        },
        {
          "id": "t2",
          "group": "小陈",
          "label": "英语",
          "value": 92
        },
        {
          "id": "t3",
          "group": "小陈",
          "label": "物理",
          "value": 79
        },
        {
          "id": "t4",
          "group": "小林",
          "label": "数学",
          "value": 95
        },
        {
          "id": "t5",
          "group": "小林",
          "label": "英语",
          "value": 84
        },
        {
          "id": "t6",
          "group": "小林",
          "label": "物理",
          "value": 90
        },
        {
          "id": "t7",
          "group": "小周",
          "label": "数学",
          "value": 76
        },
        {
          "id": "t8",
          "group": "小周",
          "label": "英语",
          "value": 88
        },
        {
          "id": "t9",
          "group": "小周",
          "label": "物理",
          "value": 82
        }
      ]
    },
  },

  SupplyNetwork: {
    file: 'supplyNetwork.json',
    data: {
      "title": "区域供应网络",
      "items": [],
      "graphData": {
        "nodes": [
          {
            "id": "s1",
            "label": "苏州工厂",
            "description": "整机生产"
          },
          {
            "id": "s2",
            "label": "东莞工厂",
            "description": "配件生产"
          },
          {
            "id": "w1",
            "label": "华东仓",
            "description": "区域配送"
          },
          {
            "id": "w2",
            "label": "华南仓",
            "description": "区域配送"
          },
          {
            "id": "r1",
            "label": "门店",
            "description": "终端销售"
          }
        ],
        "edges": [
          {
            "from": "s1",
            "to": "w1",
            "value": 320,
            "label": "320 台/周"
          },
          {
            "from": "s2",
            "to": "w2",
            "value": 180,
            "label": "180 台/周"
          },
          {
            "from": "w1",
            "to": "r1",
            "value": 260,
            "label": "260 台/周"
          },
          {
            "from": "w2",
            "to": "r1",
            "value": 140,
            "label": "140 台/周"
          },
          {
            "from": "s1",
            "to": "w2",
            "value": 90
          }
        ]
      }
    },
  },
  InventoryHeatmap: {
    file: 'inventoryHeatmap.json',
    data: {
      "title": "区域仓库存分布",
      "items": [
        {
          "id": "i1",
          "group": "华东仓",
          "label": "空调",
          "value": 420
        },
        {
          "id": "i2",
          "group": "华东仓",
          "label": "冰箱",
          "value": 260
        },
        {
          "id": "i3",
          "group": "华东仓",
          "label": "洗衣机",
          "value": 180
        },
        {
          "id": "i4",
          "group": "华南仓",
          "label": "空调",
          "value": 310
        },
        {
          "id": "i5",
          "group": "华南仓",
          "label": "冰箱",
          "value": 95
        },
        {
          "id": "i6",
          "group": "华南仓",
          "label": "洗衣机",
          "value": 240
        },
        {
          "id": "i7",
          "group": "华北仓",
          "label": "空调",
          "value": 150
        },
        {
          "id": "i8",
          "group": "华北仓",
          "label": "冰箱",
          "value": 60
        },
        {
          "id": "i9",
          "group": "华北仓",
          "label": "洗衣机",
          "value": 88
        }
      ]
    },
  },
  ShippingMatrix: {
    file: 'shippingMatrix.json',
    data: {
      "title": "月度发运流向",
      "items": [
        {
          "id": "f1",
          "group": "华东",
          "label": "华南",
          "value": 320
        },
        {
          "id": "f2",
          "group": "华东",
          "label": "华北",
          "value": 150
        },
        {
          "id": "f3",
          "group": "华南",
          "label": "华东",
          "value": 210
        },
        {
          "id": "f4",
          "group": "华南",
          "label": "华北",
          "value": 90
        },
        {
          "id": "f5",
          "group": "华北",
          "label": "华东",
          "value": 130
        }
      ]
    },
  },
  LeadTimeWaterfall: {
    file: 'leadTimeWaterfall.json',
    data: {
      "title": "订单交付周期拆解",
      "items": [
        {
          "id": "l1",
          "label": "订单处理",
          "value": 1
        },
        {
          "id": "l2",
          "label": "生产排期",
          "value": 4
        },
        {
          "id": "l3",
          "label": "生产制造",
          "value": 7
        },
        {
          "id": "l4",
          "label": "质检包装",
          "value": 2
        },
        {
          "id": "l5",
          "label": "干线运输",
          "value": 3
        },
        {
          "id": "l6",
          "label": "末端配送",
          "value": 1
        }
      ]
    },
  },
  CapacityBalance: {
    file: 'capacityBalance.json',
    data: {
      "title": "产线产能核对",
      "items": [
        {
          "id": "b1",
          "group": "A 线",
          "label": "产能",
          "value": 1200
        },
        {
          "id": "b2",
          "group": "A 线",
          "label": "负载",
          "value": 1050
        },
        {
          "id": "b3",
          "group": "B 线",
          "label": "产能",
          "value": 900
        },
        {
          "id": "b4",
          "group": "B 线",
          "label": "负载",
          "value": 1100
        },
        {
          "id": "b5",
          "group": "C 线",
          "label": "产能",
          "value": 800
        },
        {
          "id": "b6",
          "group": "C 线",
          "label": "负载",
          "value": 620
        }
      ]
    },
  },
  WarehouseLayout: {
    file: 'warehouseLayout.json',
    data: {
      "title": "中心仓库区巡检",
      "items": [
        {
          "id": "k1",
          "group": "收货区",
          "label": "卸货平台",
          "description": "月台 1-6",
          "value": 72
        },
        {
          "id": "k2",
          "group": "收货区",
          "label": "待检区",
          "description": "质检位",
          "value": 48
        },
        {
          "id": "k3",
          "group": "存储区",
          "label": "重型货架",
          "description": "A 排",
          "value": 88
        },
        {
          "id": "k4",
          "group": "存储区",
          "label": "轻型货架",
          "description": "B 排",
          "value": 64
        },
        {
          "id": "k5",
          "group": "发货区",
          "label": "分拣位",
          "description": "波次分拣",
          "value": 91
        },
        {
          "id": "k6",
          "group": "发货区",
          "label": "集货区",
          "description": "装车口",
          "value": 35
        }
      ]
    },
  },
  RouteSchedule: {
    file: 'routeSchedule.json',
    data: {
      "title": "城配线路班次",
      "items": [
        {
          "id": "r1",
          "group": "中心城区线",
          "label": "06:30",
          "description": "4.2 米厢货"
        },
        {
          "id": "r2",
          "group": "中心城区线",
          "label": "10:00"
        },
        {
          "id": "r3",
          "group": "中心城区线",
          "label": "15:30"
        },
        {
          "id": "r4",
          "group": "郊区环线",
          "label": "07:00",
          "description": "依维柯"
        },
        {
          "id": "r5",
          "group": "郊区环线",
          "label": "13:00"
        },
        {
          "id": "r6",
          "group": "机场快线",
          "label": "05:40",
          "description": "冷链车"
        },
        {
          "id": "r7",
          "group": "机场快线",
          "label": "16:20"
        }
      ]
    },
  },
  FillRateChart: {
    file: 'fillRateChart.json',
    data: {
      "title": "重点 SKU 满足率",
      "items": [
        {
          "id": "p1",
          "label": "空调挂机",
          "value": 96,
          "secondary": 95
        },
        {
          "id": "p2",
          "label": "冰箱双门",
          "value": 88,
          "secondary": 95
        },
        {
          "id": "p3",
          "label": "洗衣机滚筒",
          "value": 74,
          "secondary": 90
        },
        {
          "id": "p4",
          "label": "热水器",
          "value": 99,
          "secondary": 95
        },
        {
          "id": "p5",
          "label": "小家电",
          "value": 82,
          "secondary": 85
        }
      ]
    },
  },
  BullwhipChart: {
    file: 'bullwhipChart.json',
    data: {
      "title": "需求波动逐级放大",
      "items": [
        {
          "id": "w1",
          "label": "零售终端",
          "value": 100,
          "description": "真实需求"
        },
        {
          "id": "w2",
          "label": "区域批发",
          "value": 160
        },
        {
          "id": "w3",
          "label": "省级分销",
          "value": 240,
          "description": "批量折扣驱动"
        },
        {
          "id": "w4",
          "label": "工厂订单",
          "value": 320
        }
      ]
    },
  },
  ColdChain: {
    file: 'coldChain.json',
    data: {
      "title": "冷链干线温控",
      "items": [
        {
          "id": "c1",
          "group": "干线一",
          "label": "08:00",
          "value": 3.2,
          "secondary": 8,
          "duration": 0
        },
        {
          "id": "c2",
          "group": "干线一",
          "label": "10:00",
          "value": 4.1,
          "secondary": 8,
          "duration": 0
        },
        {
          "id": "c3",
          "group": "干线一",
          "label": "12:00",
          "value": 8.6,
          "secondary": 8,
          "duration": 0
        },
        {
          "id": "c4",
          "group": "干线二",
          "label": "10:00",
          "value": 3.8,
          "secondary": 8,
          "duration": 0
        },
        {
          "id": "c5",
          "group": "干线二",
          "label": "12:00",
          "value": 4.4,
          "secondary": 8,
          "duration": 0
        },
        {
          "id": "c6",
          "group": "干线二",
          "label": "14:00",
          "value": 5.2,
          "secondary": 8,
          "duration": 0
        }
      ]
    },
  },

  CommunityGraph: {
    file: 'communityGraph.json',
    data: {
      "title": "兴趣社群结构",
      "items": [],
      "graphData": {
        "nodes": [
          {
            "id": "a1",
            "label": "阿岚"
          },
          {
            "id": "a2",
            "label": "小北"
          },
          {
            "id": "a3",
            "label": "阿哲"
          },
          {
            "id": "b1",
            "label": "老徐"
          },
          {
            "id": "b2",
            "label": "大鹏"
          },
          {
            "id": "b3",
            "label": "小葵"
          },
          {
            "id": "c1",
            "label": "七七"
          },
          {
            "id": "c2",
            "label": "半夏"
          }
        ],
        "edges": [
          {
            "from": "a1",
            "to": "a2"
          },
          {
            "from": "a1",
            "to": "a3"
          },
          {
            "from": "a2",
            "to": "a3"
          },
          {
            "from": "b1",
            "to": "b2"
          },
          {
            "from": "b2",
            "to": "b3"
          },
          {
            "from": "b1",
            "to": "b3"
          },
          {
            "from": "c1",
            "to": "c2"
          },
          {
            "from": "a2",
            "to": "c1"
          }
        ]
      }
    },
  },
  CentralityRank: {
    file: 'centralityRank.json',
    data: {
      "title": "社群影响力排名",
      "items": [
        {
          "id": "r1",
          "label": "@科技老徐",
          "value": 96,
          "description": "中心度 0.96"
        },
        {
          "id": "r2",
          "label": "@数码小葵",
          "value": 81,
          "description": "中心度 0.81"
        },
        {
          "id": "r3",
          "label": "@快评阿哲",
          "value": 74,
          "description": "中心度 0.74"
        },
        {
          "id": "r4",
          "label": "@城市观察",
          "value": 52,
          "description": "中心度 0.52"
        },
        {
          "id": "r5",
          "label": "@半夏说",
          "value": 38,
          "description": "中心度 0.38"
        }
      ]
    },
  },
  CascadeTree: {
    file: 'cascadeTree.json',
    data: {
      "title": "爆款内容传播链",
      "items": [
        {
          "id": "o1",
          "label": "官方首发",
          "value": 0
        },
        {
          "id": "o2",
          "label": "科技大V",
          "parentId": "o1",
          "value": 3200
        },
        {
          "id": "o3",
          "label": "地方账号",
          "parentId": "o1",
          "value": 900
        },
        {
          "id": "o4",
          "label": "转发用户群",
          "parentId": "o2",
          "value": 5100
        },
        {
          "id": "o5",
          "label": "垂直社区",
          "parentId": "o2",
          "value": 1800
        },
        {
          "id": "o6",
          "label": "朋友圈扩散",
          "parentId": "o4",
          "value": 2600
        }
      ]
    },
  },
  InfluencePath: {
    file: 'influencePath.json',
    data: {
      "title": "活动影响路径",
      "items": [],
      "graphData": {
        "nodes": [
          {
            "id": "s",
            "label": "种子投放"
          },
          {
            "id": "m1",
            "label": "KOL 转发"
          },
          {
            "id": "m2",
            "label": "社群讨论"
          },
          {
            "id": "m3",
            "label": "媒体报道"
          },
          {
            "id": "t",
            "label": "落地页访问"
          }
        ],
        "edges": [
          {
            "from": "s",
            "to": "m1",
            "value": 90,
            "label": "90"
          },
          {
            "from": "s",
            "to": "m2",
            "value": 42,
            "label": "42"
          },
          {
            "from": "m1",
            "to": "m3",
            "value": 35,
            "label": "35"
          },
          {
            "from": "m1",
            "to": "t",
            "value": 60,
            "label": "60"
          },
          {
            "from": "m2",
            "to": "t",
            "value": 28,
            "label": "28"
          },
          {
            "from": "m3",
            "to": "t",
            "value": 55,
            "label": "55"
          }
        ]
      }
    },
  },
  SentimentNetwork: {
    file: 'sentimentNetwork.json',
    data: {
      "title": "新品口碑传播网络",
      "items": [],
      "graphData": {
        "nodes": [
          {
            "id": "p1",
            "label": "官方账号",
            "value": 80
          },
          {
            "id": "p2",
            "label": "测评博主",
            "value": 65
          },
          {
            "id": "n1",
            "label": "投诉用户",
            "value": -70
          },
          {
            "id": "u1",
            "label": "普通用户A",
            "value": 40
          },
          {
            "id": "u2",
            "label": "普通用户B",
            "value": -20
          },
          {
            "id": "n2",
            "label": "竞品水军",
            "value": -85
          }
        ],
        "edges": [
          {
            "from": "p1",
            "to": "u1"
          },
          {
            "from": "p2",
            "to": "u1"
          },
          {
            "from": "n1",
            "to": "u2"
          },
          {
            "from": "n2",
            "to": "n1"
          },
          {
            "from": "u1",
            "to": "u2"
          }
        ]
      }
    },
  },
  FollowerGrowth: {
    file: 'followerGrowth.json',
    data: {
      "title": "季度粉丝增长",
      "items": [
        {
          "id": "g1",
          "label": "7 月",
          "value": 12000,
          "secondary": 820
        },
        {
          "id": "g2",
          "label": "8 月",
          "value": 13400,
          "secondary": 1400
        },
        {
          "id": "g3",
          "label": "9 月",
          "value": 14900,
          "secondary": 1500
        },
        {
          "id": "g4",
          "label": "10 月",
          "value": 14720,
          "secondary": -180
        },
        {
          "id": "g5",
          "label": "11 月",
          "value": 16350,
          "secondary": 1630
        },
        {
          "id": "g6",
          "label": "12 月",
          "value": 18100,
          "secondary": 1750
        }
      ]
    },
  },
  EngagementFunnel: {
    file: 'engagementFunnel.json',
    data: {
      "title": "campaign 互动漏斗",
      "items": [
        {
          "id": "f1",
          "label": "曝光",
          "value": 120000
        },
        {
          "id": "f2",
          "label": "点击",
          "value": 18600
        },
        {
          "id": "f3",
          "label": "互动",
          "value": 5200
        },
        {
          "id": "f4",
          "label": "留资",
          "value": 1240
        },
        {
          "id": "f5",
          "label": "成交",
          "value": 310
        }
      ]
    },
  },
  ViralLoop: {
    file: 'viralLoop.json',
    data: {
      "title": "邀请裂变循环",
      "items": [
        {
          "id": "v1",
          "label": "看到邀请",
          "value": 60,
          "description": "开屏与推送"
        },
        {
          "id": "v2",
          "label": "注册",
          "value": 45,
          "description": "一键登录"
        },
        {
          "id": "v3",
          "label": "完成首单",
          "value": 30,
          "description": "新人礼包"
        },
        {
          "id": "v4",
          "label": "发起邀请",
          "value": 20,
          "description": "双向奖励"
        }
      ]
    },
  },
  MentionStream: {
    file: 'mentionStream.json',
    data: {
      "title": "品牌提及热度",
      "items": [
        {
          "id": "m1",
          "group": "新品名",
          "label": "周一",
          "value": 120
        },
        {
          "id": "m2",
          "group": "新品名",
          "label": "周二",
          "value": 340
        },
        {
          "id": "m3",
          "group": "新品名",
          "label": "周三",
          "value": 520
        },
        {
          "id": "m4",
          "group": "新品名",
          "label": "周四",
          "value": 260
        },
        {
          "id": "m5",
          "group": "竞品名",
          "label": "周一",
          "value": 180
        },
        {
          "id": "m6",
          "group": "竞品名",
          "label": "周二",
          "value": 160
        },
        {
          "id": "m7",
          "group": "竞品名",
          "label": "周三",
          "value": 210
        },
        {
          "id": "m8",
          "group": "竞品名",
          "label": "周四",
          "value": 190
        }
      ]
    },
  },
  NetworkDensity: {
    file: 'networkDensity.json',
    data: {
      "title": "各部门协作密度",
      "items": [
        {
          "id": "d1",
          "label": "产品团队",
          "value": 82,
          "secondary": 12,
          "duration": 55
        },
        {
          "id": "d2",
          "label": "研发团队",
          "value": 64,
          "secondary": 40,
          "duration": 130
        },
        {
          "id": "d3",
          "label": "市场团队",
          "value": 48,
          "secondary": 18,
          "duration": 42
        },
        {
          "id": "d4",
          "label": "跨部门项目组",
          "value": 31,
          "secondary": 26,
          "duration": 30
        }
      ]
    },
  },

  IsometricBar: {
    file: 'isometricBar.json',
    data: {
      "title": "季度营收立体对比",
      "items": [
        {
          "id": "b1",
          "label": "一季度",
          "value": 860
        },
        {
          "id": "b2",
          "label": "二季度",
          "value": 1120
        },
        {
          "id": "b3",
          "label": "三季度",
          "value": 980
        },
        {
          "id": "b4",
          "label": "四季度",
          "value": 1450
        }
      ]
    },
  },
  Bar3D: {
    file: 'bar3D.json',
    data: {
      "title": "产品线销量对比",
      "items": [
        {
          "id": "d1",
          "group": "线上",
          "label": "华东",
          "value": 320
        },
        {
          "id": "d2",
          "group": "线上",
          "label": "华南",
          "value": 260
        },
        {
          "id": "d3",
          "group": "线上",
          "label": "华北",
          "value": 190
        },
        {
          "id": "d4",
          "group": "线下",
          "label": "华东",
          "value": 210
        },
        {
          "id": "d5",
          "group": "线下",
          "label": "华南",
          "value": 280
        },
        {
          "id": "d6",
          "group": "线下",
          "label": "华北",
          "value": 150
        }
      ]
    },
  },
  IsoCube: {
    file: 'isoCube.json',
    data: {
      "title": "项目体量一览",
      "items": [
        {
          "id": "c1",
          "label": "官网改版",
          "value": 40
        },
        {
          "id": "c2",
          "label": "会员体系",
          "value": 90
        },
        {
          "id": "c3",
          "label": "数据看板",
          "value": 65
        },
        {
          "id": "c4",
          "label": "开放平台",
          "value": 120
        },
        {
          "id": "c5",
          "label": "移动端",
          "value": 75
        }
      ]
    },
  },
  StaircaseChart: {
    file: 'staircaseChart.json',
    data: {
      "title": "客户成长阶梯",
      "items": [
        {
          "id": "s1",
          "label": "试用",
          "description": "注册即用"
        },
        {
          "id": "s2",
          "label": "标准版",
          "description": "团队协作"
        },
        {
          "id": "s3",
          "label": "专业版",
          "description": "高级权限"
        },
        {
          "id": "s4",
          "label": "旗舰版",
          "description": "专属支持"
        }
      ]
    },
  },
  StepPyramid: {
    file: 'stepPyramid.json',
    data: {
      "title": "会员分层",
      "items": [
        {
          "id": "p1",
          "label": "普通会员",
          "description": "4.2 万人"
        },
        {
          "id": "p2",
          "label": "银卡会员",
          "description": "1.1 万人"
        },
        {
          "id": "p3",
          "label": "金卡会员",
          "description": "3800 人"
        },
        {
          "id": "p4",
          "label": "钻石会员",
          "description": "620 人"
        }
      ]
    },
  },
  LayerStack: {
    file: 'layerStack.json',
    data: {
      "title": "平台技术栈分层",
      "items": [
        {
          "id": "l1",
          "label": "接入层",
          "description": "网关与限流"
        },
        {
          "id": "l2",
          "label": "服务层",
          "description": "业务微服务"
        },
        {
          "id": "l3",
          "label": "数据层",
          "description": "库与缓存"
        },
        {
          "id": "l4",
          "label": "基础设施",
          "description": "容器与监控"
        }
      ]
    },
  },
  IsoMap: {
    file: 'isoMap.json',
    data: {
      "title": "门店网格产出",
      "items": [
        {
          "id": "m1",
          "group": "一排",
          "label": "A 位",
          "value": 82
        },
        {
          "id": "m2",
          "group": "一排",
          "label": "B 位",
          "value": 64
        },
        {
          "id": "m3",
          "group": "一排",
          "label": "C 位",
          "value": 91
        },
        {
          "id": "m4",
          "group": "二排",
          "label": "A 位",
          "value": 55
        },
        {
          "id": "m5",
          "group": "二排",
          "label": "B 位",
          "value": 73
        },
        {
          "id": "m6",
          "group": "二排",
          "label": "C 位",
          "value": 47
        }
      ]
    },
  },
  CubeGrid: {
    file: 'cubeGrid.json',
    data: {
      "title": "班组产能矩阵",
      "items": [
        {
          "id": "g1",
          "group": "早班",
          "label": "缝制",
          "value": 420
        },
        {
          "id": "g2",
          "group": "早班",
          "label": "质检",
          "value": 360
        },
        {
          "id": "g3",
          "group": "早班",
          "label": "包装",
          "value": 300
        },
        {
          "id": "g4",
          "group": "中班",
          "label": "缝制",
          "value": 380
        },
        {
          "id": "g5",
          "group": "中班",
          "label": "质检",
          "value": 410
        },
        {
          "id": "g6",
          "group": "中班",
          "label": "包装",
          "value": 280
        }
      ]
    },
  },
  TerraceChart: {
    file: 'terraceChart.json',
    data: {
      "title": "渠道层级收益",
      "items": [
        {
          "id": "t1",
          "label": "直营大客户",
          "description": "贡献 45%"
        },
        {
          "id": "t2",
          "label": "区域代理",
          "description": "贡献 30%"
        },
        {
          "id": "t3",
          "label": "线上分销",
          "description": "贡献 18%"
        },
        {
          "id": "t4",
          "label": "零售散单",
          "description": "贡献 7%"
        }
      ]
    },
  },
  PrismChart: {
    file: 'prismChart.json',
    data: {
      "title": "渠道贡献棱柱",
      "items": [
        {
          "id": "r1",
          "label": "直营",
          "value": 450
        },
        {
          "id": "r2",
          "label": "代理",
          "value": 300
        },
        {
          "id": "r3",
          "label": "线上",
          "value": 180
        },
        {
          "id": "r4",
          "label": "零售",
          "value": 70
        }
      ]
    },
  },

  PictogramBar: {
    file: 'pictogramBar.json',
    data: {
      "title": "通勤方式人数",
      "items": [
        {
          "id": "k1",
          "label": "地铁通勤",
          "value": 3400,
          "description": "train-front"
        },
        {
          "id": "k2",
          "label": "自驾",
          "value": 2100,
          "description": "car"
        },
        {
          "id": "k3",
          "label": "骑行",
          "value": 900,
          "description": "bike"
        },
        {
          "id": "k4",
          "label": "步行",
          "value": 600,
          "description": "footprints"
        }
      ]
    },
  },
  IconArray: {
    file: 'iconArray.json',
    data: {
      "title": "受访样本构成",
      "items": [
        {
          "id": "a1",
          "label": "一线门店",
          "value": 8,
          "description": "building"
        },
        {
          "id": "a2",
          "label": "仓储物流",
          "value": 6,
          "description": "truck"
        },
        {
          "id": "a3",
          "label": "总部职能",
          "value": 4,
          "description": "briefcase"
        },
        {
          "id": "a4",
          "label": "外包伙伴",
          "value": 3,
          "description": "handshake"
        }
      ]
    },
  },
  IsotypeChart: {
    file: 'isotypeChart.json',
    data: {
      "title": "设备保有清单",
      "items": [
        {
          "id": "t1",
          "label": "叉车",
          "value": 12,
          "secondary": 1,
          "description": "truck"
        },
        {
          "id": "t2",
          "label": "传送带",
          "value": 6,
          "secondary": 1,
          "description": "activity"
        },
        {
          "id": "t3",
          "label": "货架组",
          "value": 24,
          "secondary": 2,
          "description": "layers"
        },
        {
          "id": "t4",
          "label": "打包台",
          "value": 8,
          "secondary": 1,
          "description": "package"
        }
      ]
    },
  },
  PictoFraction: {
    file: 'pictoFraction.json',
    data: {
      "title": "车位占用情况",
      "items": [
        {
          "id": "f1",
          "label": "地面车位",
          "value": 68,
          "secondary": 90,
          "description": "car"
        },
        {
          "id": "f2",
          "label": "地库车位",
          "value": 210,
          "secondary": 260,
          "description": "building"
        },
        {
          "id": "f3",
          "label": "访客车位",
          "value": 12,
          "secondary": 30,
          "description": "flag"
        }
      ]
    },
  },
  EmojiRating: {
    file: 'emojiRating.json',
    data: {
      "title": "课程满意度评分",
      "items": [
        {
          "id": "e1",
          "label": "内容实用度",
          "value": 5
        },
        {
          "id": "e2",
          "label": "讲师表达",
          "value": 4
        },
        {
          "id": "e3",
          "label": "节奏安排",
          "value": 3
        },
        {
          "id": "e4",
          "label": "答疑环节",
          "value": 2
        }
      ]
    },
  },
  FaceChart: {
    file: 'faceChart.json',
    data: {
      "title": "部门情绪温度",
      "items": [
        {
          "id": "m1",
          "label": "产品部",
          "value": 88
        },
        {
          "id": "m2",
          "label": "研发部",
          "value": 66
        },
        {
          "id": "m3",
          "label": "客服部",
          "value": 45
        },
        {
          "id": "m4",
          "label": "运营部",
          "value": 28
        }
      ]
    },
  },
  SymbolMap: {
    file: 'symbolMap.json',
    data: {
      "title": "园区设施矩阵",
      "items": [
        {
          "id": "y1",
          "group": "东园区",
          "label": "餐饮",
          "value": 6,
          "description": "utensils"
        },
        {
          "id": "y2",
          "group": "东园区",
          "label": "停车",
          "value": 9,
          "description": "car"
        },
        {
          "id": "y3",
          "group": "东园区",
          "label": "会议",
          "value": 4,
          "description": "users"
        },
        {
          "id": "y4",
          "group": "西园区",
          "label": "餐饮",
          "value": 3,
          "description": "utensils"
        },
        {
          "id": "y5",
          "group": "西园区",
          "label": "停车",
          "value": 5,
          "description": "car"
        },
        {
          "id": "y6",
          "group": "西园区",
          "label": "会议",
          "value": 8,
          "description": "users"
        }
      ]
    },
  },
  StickerSheet: {
    file: 'stickerSheet.json',
    data: {
      "title": "物流能力标签",
      "items": [
        {
          "id": "t1",
          "label": "冷链直送",
          "description": "snowflake"
        },
        {
          "id": "t2",
          "label": "次日达",
          "description": "zap"
        },
        {
          "id": "t3",
          "label": "全程可视",
          "description": "map-pin"
        },
        {
          "id": "t4",
          "label": "同城闪送",
          "description": "rocket"
        },
        {
          "id": "t5",
          "label": "逆向物流",
          "description": "repeat"
        },
        {
          "id": "t6",
          "label": "跨境专线",
          "description": "plane"
        }
      ]
    },
  },
  BadgeWall: {
    file: 'badgeWall.json',
    data: {
      "title": "新人任务集章",
      "items": [
        {
          "id": "w1",
          "label": "完成入职课",
          "value": 100,
          "description": "graduation-cap"
        },
        {
          "id": "w2",
          "label": "首单交付",
          "value": 100,
          "description": "package"
        },
        {
          "id": "w3",
          "label": "跨组协作",
          "value": 60,
          "description": "users"
        },
        {
          "id": "w4",
          "label": "内部分享",
          "value": 20,
          "description": "mic"
        }
      ]
    },
  },
  AvatarStrip: {
    file: 'avatarStrip.json',
    data: {
      "title": "项目核心成员",
      "items": [
        {
          "id": "p1",
          "label": "林晚晴",
          "description": "项目负责人"
        },
        {
          "id": "p2",
          "label": "沈叙白",
          "description": "架构师"
        },
        {
          "id": "p3",
          "label": "Alex Sun",
          "description": "数据工程"
        },
        {
          "id": "p4",
          "label": "顾一帆",
          "description": "设计支持"
        }
      ]
    },
  },

  LiquidChart: {
    file: 'liquidChart.json',
    data: {
      "title": "年度目标水位",
      "items": [
        {
          "id": "q1",
          "label": "营收目标",
          "value": 78
        },
        {
          "id": "q2",
          "label": "获客目标",
          "value": 54
        },
        {
          "id": "q3",
          "label": "续约目标",
          "value": 91
        }
      ]
    },
  },
  Thermometer: {
    file: 'thermometer.json',
    data: {
      "title": "筹款进度温度计",
      "items": [
        {
          "id": "t1",
          "label": "教育基金",
          "value": 62
        },
        {
          "id": "t2",
          "label": "医疗救助",
          "value": 35
        },
        {
          "id": "t3",
          "label": "乡村书屋",
          "value": 84
        }
      ]
    },
  },
  BatteryChart: {
    file: 'batteryChart.json',
    data: {
      "title": "巡检设备电量",
      "items": [
        {
          "id": "b1",
          "label": "巡检机器人",
          "value": 82
        },
        {
          "id": "b2",
          "label": "手持终端",
          "value": 46
        },
        {
          "id": "b3",
          "label": "备用电源",
          "value": 93
        },
        {
          "id": "b4",
          "label": "传感网关",
          "value": 21
        }
      ]
    },
  },
  FuelGauge: {
    file: 'fuelGauge.json',
    data: {
      "title": "储罐余量",
      "items": [
        {
          "id": "f1",
          "label": "1 号罐",
          "value": 72
        },
        {
          "id": "f2",
          "label": "2 号罐",
          "value": 38
        },
        {
          "id": "f3",
          "label": "3 号罐",
          "value": 85
        }
      ]
    },
  },
  Speedometer: {
    file: 'speedometer.json',
    data: {
      "title": "服务实时吞吐",
      "items": [
        {
          "id": "s1",
          "label": "网关",
          "value": 4200,
          "secondary": 8000
        },
        {
          "id": "s2",
          "label": "订单服务",
          "value": 2600,
          "secondary": 5000
        },
        {
          "id": "s3",
          "label": "报表服务",
          "value": 700,
          "secondary": 3000
        }
      ]
    },
  },
  OdometerChart: {
    file: 'odometerChart.json',
    data: {
      "title": "年度累计里程",
      "items": [
        {
          "id": "o1",
          "label": "配送车队",
          "value": 186420
        },
        {
          "id": "o2",
          "label": "自营班车",
          "value": 92310
        },
        {
          "id": "o3",
          "label": "同城众包",
          "value": 45087
        }
      ]
    },
  },
  PressureGauge: {
    file: 'pressureGauge.json',
    data: {
      "title": "核心链路压力",
      "items": [
        {
          "id": "p1",
          "label": "支付网关",
          "value": 72
        },
        {
          "id": "p2",
          "label": "库存服务",
          "value": 44
        },
        {
          "id": "p3",
          "label": "推送服务",
          "value": 91
        }
      ]
    },
  },
  HumidityBar: {
    file: 'humidityBar.json',
    data: {
      "title": "库房湿度监测",
      "items": [
        {
          "id": "h1",
          "label": "原料仓",
          "value": 62
        },
        {
          "id": "h2",
          "label": "成品仓",
          "value": 48
        },
        {
          "id": "h3",
          "label": "恒温仓",
          "value": 55
        },
        {
          "id": "h4",
          "label": "暂存区",
          "value": 74
        }
      ]
    },
  },
  TankLevel: {
    file: 'tankLevel.json',
    data: {
      "title": "料仓液位巡检",
      "items": [
        {
          "id": "k1",
          "label": "原料罐 A",
          "value": 66
        },
        {
          "id": "k2",
          "label": "原料罐 B",
          "value": 28
        },
        {
          "id": "k3",
          "label": "成品罐 C",
          "value": 82
        }
      ]
    },
  },
  LoadBar: {
    file: 'loadBar.json',
    data: {
      "title": "组件负载核对",
      "items": [
        {
          "id": "l1",
          "label": "数据库",
          "value": 780,
          "secondary": 1000
        },
        {
          "id": "l2",
          "label": "消息队列",
          "value": 640,
          "secondary": 800
        },
        {
          "id": "l3",
          "label": "缓存集群",
          "value": 350,
          "secondary": 900
        },
        {
          "id": "l4",
          "label": "导出服务",
          "value": 260,
          "secondary": 240
        }
      ]
    },
  },

  VersusCard: {
    file: 'versusCard.json',
    data: {
      "title": "新旧方案对比",
      "items": [
        {
          "id": "v1",
          "group": "现有方案",
          "label": "部署时长(分)",
          "value": 45
        },
        {
          "id": "v2",
          "group": "现有方案",
          "label": "回滚耗时(分)",
          "value": 20
        },
        {
          "id": "v3",
          "group": "现有方案",
          "label": "发布成功率(%)",
          "value": 92
        },
        {
          "id": "v4",
          "group": "蓝绿方案",
          "label": "部署时长(分)",
          "value": 12
        },
        {
          "id": "v5",
          "group": "蓝绿方案",
          "label": "回滚耗时(分)",
          "value": 3
        },
        {
          "id": "v6",
          "group": "蓝绿方案",
          "label": "发布成功率(%)",
          "value": 99
        }
      ]
    },
  },
  BeforeAfter: {
    file: 'beforeAfter.json',
    data: {
      "title": "性能优化前后",
      "items": [
        {
          "id": "a1",
          "label": "首页加载(ms)",
          "value": 2400,
          "secondary": 1100
        },
        {
          "id": "a2",
          "label": "接口 P95(ms)",
          "value": 860,
          "secondary": 420
        },
        {
          "id": "a3",
          "label": "包体积(KB)",
          "value": 1850,
          "secondary": 990
        },
        {
          "id": "a4",
          "label": "首屏请求数",
          "value": 42,
          "secondary": 18
        }
      ]
    },
  },
  DiffHighlight: {
    file: 'diffHighlight.json',
    data: {
      "title": "配置迁移核对",
      "items": [
        {
          "id": "d1",
          "label": "超时时间(s)",
          "value": 30,
          "secondary": 15
        },
        {
          "id": "d2",
          "label": "重试次数",
          "value": 3,
          "secondary": 3
        },
        {
          "id": "d3",
          "label": "连接池",
          "value": 20,
          "secondary": 50
        },
        {
          "id": "d4",
          "label": "日志级别",
          "value": 2,
          "secondary": 1
        }
      ]
    },
  },
  SplitBar: {
    file: 'splitBar.json',
    data: {
      "title": "用户来源构成",
      "items": [
        {
          "id": "s1",
          "label": "新客占比",
          "value": 42,
          "secondary": 58
        },
        {
          "id": "s2",
          "label": "移动端占比",
          "value": 71,
          "secondary": 29
        },
        {
          "id": "s3",
          "label": "会员占比",
          "value": 33,
          "secondary": 67
        }
      ]
    },
  },
  StackedCompare: {
    file: 'stackedCompare.json',
    data: {
      "title": "预算构成对比",
      "items": [
        {
          "id": "c1",
          "group": "研发预算",
          "label": "人力",
          "value": 620
        },
        {
          "id": "c2",
          "group": "研发预算",
          "label": "云资源",
          "value": 210
        },
        {
          "id": "c3",
          "group": "研发预算",
          "label": "采购",
          "value": 90
        },
        {
          "id": "c4",
          "group": "市场预算",
          "label": "投放",
          "value": 380
        },
        {
          "id": "c5",
          "group": "市场预算",
          "label": "活动",
          "value": 150
        },
        {
          "id": "c6",
          "group": "市场预算",
          "label": "人力",
          "value": 120
        }
      ]
    },
  },
  RankingPodium: {
    file: 'rankingPodium.json',
    data: {
      "title": "月度销售前三",
      "items": [
        {
          "id": "p1",
          "label": "赵敏",
          "value": 486
        },
        {
          "id": "p2",
          "label": "李长风",
          "value": 452
        },
        {
          "id": "p3",
          "label": "王砚秋",
          "value": 431
        }
      ]
    },
  },
  RankList: {
    file: 'rankList.json',
    data: {
      "title": "团队绩效排名",
      "items": [
        {
          "id": "r1",
          "label": "交付一组",
          "value": 96,
          "description": "综合 96"
        },
        {
          "id": "r2",
          "label": "交付三组",
          "value": 91,
          "description": "综合 91"
        },
        {
          "id": "r3",
          "label": "交付二组",
          "value": 87,
          "description": "综合 87"
        },
        {
          "id": "r4",
          "label": "交付五组",
          "value": 82,
          "description": "综合 82"
        },
        {
          "id": "r5",
          "label": "交付四组",
          "value": 74,
          "description": "综合 74"
        }
      ]
    },
  },
  MatchBracket: {
    file: 'matchBracket.json',
    data: {
      "title": "城市赛对阵",
      "items": [
        {
          "id": "m1",
          "label": "星城战队",
          "description": "2:1"
        },
        {
          "id": "m2",
          "label": "江畔队",
          "parentId": "m1",
          "description": "2:0"
        },
        {
          "id": "m3",
          "label": "北岭队",
          "parentId": "m2"
        },
        {
          "id": "m4",
          "label": "云溪队",
          "parentId": "m2"
        },
        {
          "id": "m5",
          "label": "城南队",
          "parentId": "m1"
        },
        {
          "id": "m6",
          "label": "曙光队",
          "parentId": "m1"
        }
      ]
    },
  },
  TournamentTree: {
    file: 'tournamentTree.json',
    data: {
      "title": "杯赛晋级树",
      "items": [
        {
          "id": "t1",
          "label": "冠军"
        },
        {
          "id": "t2",
          "label": "决赛 A",
          "parentId": "t1"
        },
        {
          "id": "t3",
          "label": "决赛 B",
          "parentId": "t1"
        },
        {
          "id": "t4",
          "label": "半队甲",
          "parentId": "t2"
        },
        {
          "id": "t5",
          "label": "半队乙",
          "parentId": "t2"
        },
        {
          "id": "t6",
          "label": "半队丙",
          "parentId": "t3"
        },
        {
          "id": "t7",
          "label": "半队丁",
          "parentId": "t3"
        }
      ]
    },
  },
  FormGuide: {
    file: 'formGuide.json',
    data: {
      "title": "联赛近期战绩",
      "items": [
        {
          "id": "g1",
          "group": "星城战队",
          "label": "胜"
        },
        {
          "id": "g2",
          "group": "星城战队",
          "label": "胜"
        },
        {
          "id": "g3",
          "group": "星城战队",
          "label": "平"
        },
        {
          "id": "g4",
          "group": "星城战队",
          "label": "胜"
        },
        {
          "id": "g5",
          "group": "江畔队",
          "label": "负"
        },
        {
          "id": "g6",
          "group": "江畔队",
          "label": "平"
        },
        {
          "id": "g7",
          "group": "江畔队",
          "label": "胜"
        },
        {
          "id": "g8",
          "group": "江畔队",
          "label": "负"
        }
      ]
    },
  },

  ColorPalette: {
    file: 'colorPalette.json',
    data: {
      "title": "品牌色板",
      "items": [
        {
          "id": "c1",
          "label": "主色 蓝",
          "description": "#2563eb"
        },
        {
          "id": "c2",
          "label": "辅色 青",
          "description": "#0ea5e9"
        },
        {
          "id": "c3",
          "label": "强调 橙",
          "description": "#f97316"
        },
        {
          "id": "c4",
          "label": "成功 绿",
          "description": "#16a34a"
        },
        {
          "id": "c5",
          "label": "警示 红",
          "description": "#dc2626"
        },
        {
          "id": "c6",
          "label": "中性 灰",
          "description": "#64748b"
        }
      ]
    },
  },
  TypeScale: {
    file: 'typeScale.json',
    data: {
      "title": "字阶规范",
      "items": [
        {
          "id": "t1",
          "label": "标题一",
          "value": 28
        },
        {
          "id": "t2",
          "label": "标题二",
          "value": 22
        },
        {
          "id": "t3",
          "label": "正文",
          "value": 15
        },
        {
          "id": "t4",
          "label": "注释",
          "value": 12
        }
      ]
    },
  },
  SpacingScale: {
    file: 'spacingScale.json',
    data: {
      "title": "间距规范",
      "items": [
        {
          "id": "s1",
          "label": "紧凑 xs",
          "value": 4
        },
        {
          "id": "s2",
          "label": "小 sm",
          "value": 8
        },
        {
          "id": "s3",
          "label": "中 md",
          "value": 12
        },
        {
          "id": "s4",
          "label": "大 lg",
          "value": 16
        },
        {
          "id": "s5",
          "label": "特大 xl",
          "value": 24
        }
      ]
    },
  },
  RadiusScale: {
    file: 'radiusScale.json',
    data: {
      "title": "圆角规范",
      "items": [
        {
          "id": "r1",
          "label": "面板",
          "value": 10
        },
        {
          "id": "r2",
          "label": "节点",
          "value": 12
        },
        {
          "id": "r3",
          "label": "卡片",
          "value": 20
        },
        {
          "id": "r4",
          "label": "胶囊",
          "value": 26
        }
      ]
    },
  },
  IconGrid: {
    file: 'iconGrid.json',
    data: {
      "title": "功能图标栅格",
      "items": [
        {
          "id": "i1",
          "label": "数据",
          "description": "database"
        },
        {
          "id": "i2",
          "label": "计算",
          "description": "cpu"
        },
        {
          "id": "i3",
          "label": "安全",
          "description": "shield"
        },
        {
          "id": "i4",
          "label": "发布",
          "description": "rocket"
        },
        {
          "id": "i5",
          "label": "监控",
          "description": "gauge"
        },
        {
          "id": "i6",
          "label": "告警",
          "description": "alert-triangle"
        }
      ]
    },
  },
  ComponentStates: {
    file: 'componentStates.json',
    data: {
      "title": "按钮状态规范",
      "items": [
        {
          "id": "b1",
          "label": "默认",
          "description": "确认提交"
        },
        {
          "id": "b2",
          "label": "次要",
          "description": "稍后再说"
        },
        {
          "id": "b3",
          "label": "禁用",
          "description": "不可用"
        },
        {
          "id": "b4",
          "label": "加载中",
          "description": "提交中…"
        }
      ]
    },
  },
  MockupFrame: {
    file: 'mockupFrame.json',
    data: {
      "title": "首页骨架提案",
      "items": [
        {
          "id": "m1",
          "label": "顶部导航",
          "value": 1
        },
        {
          "id": "m2",
          "label": "主视觉",
          "value": 3
        },
        {
          "id": "m3",
          "label": "内容卡片",
          "value": 2
        },
        {
          "id": "m4",
          "label": "页脚",
          "value": 1
        }
      ]
    },
  },
  ThumbnailGrid: {
    file: 'thumbnailGrid.json',
    data: {
      "title": "封面素材规格",
      "items": [
        {
          "id": "n1",
          "label": "横幅",
          "value": 16,
          "secondary": 9
        },
        {
          "id": "n2",
          "label": "方图",
          "value": 1,
          "secondary": 1
        },
        {
          "id": "n3",
          "label": "竖版故事",
          "value": 9,
          "secondary": 16
        },
        {
          "id": "n4",
          "label": "公众号头图",
          "value": 2,
          "secondary": 1
        }
      ]
    },
  },
  LensChart: {
    file: 'lensChart.json',
    data: {
      "title": "品类焦点透镜",
      "items": [
        {
          "id": "l1",
          "label": "家电",
          "value": 30
        },
        {
          "id": "l2",
          "label": "数码",
          "value": 22
        },
        {
          "id": "l3",
          "label": "家居",
          "value": 26
        },
        {
          "id": "l4",
          "label": "服饰",
          "value": 18
        },
        {
          "id": "l5",
          "label": "食品",
          "value": 14
        }
      ]
    },
  },
  MagnifierChart: {
    file: 'magnifierChart.json',
    data: {
      "title": "成交趋势特写",
      "items": [
        {
          "id": "g1",
          "label": "09:00",
          "value": 120
        },
        {
          "id": "g2",
          "label": "10:00",
          "value": 186
        },
        {
          "id": "g3",
          "label": "11:00",
          "value": 240
        },
        {
          "id": "g4",
          "label": "12:00",
          "value": 210
        },
        {
          "id": "g5",
          "label": "13:00",
          "value": 268
        },
        {
          "id": "g6",
          "label": "14:00",
          "value": 190
        }
      ]
    },
  },

  QqPlot: {
    file: 'qqPlot.json',
    data: {
      "title": "残差正态性检验",
      "items": [
        {
          "id": "q1",
          "label": "0.05",
          "value": -1.6,
          "secondary": -1.4
        },
        {
          "id": "q2",
          "label": "0.25",
          "value": -0.67,
          "secondary": -0.75
        },
        {
          "id": "q3",
          "label": "0.5",
          "value": 0,
          "secondary": 0.06
        },
        {
          "id": "q4",
          "label": "0.75",
          "value": 0.67,
          "secondary": 0.6
        },
        {
          "id": "q5",
          "label": "0.95",
          "value": 1.6,
          "secondary": 1.5
        }
      ]
    },
  },
  ResidualPlot: {
    file: 'residualPlot.json',
    data: {
      "title": "回归残差诊断",
      "items": [
        {
          "id": "r1",
          "label": "1",
          "value": 120,
          "secondary": -18
        },
        {
          "id": "r2",
          "label": "2",
          "value": 210,
          "secondary": 9
        },
        {
          "id": "r3",
          "label": "3",
          "value": 305,
          "secondary": -4
        },
        {
          "id": "r4",
          "label": "4",
          "value": 380,
          "secondary": 24
        },
        {
          "id": "r5",
          "label": "5",
          "value": 470,
          "secondary": -30
        },
        {
          "id": "r6",
          "label": "6",
          "value": 560,
          "secondary": 6
        }
      ]
    },
  },
  RegressionScatter: {
    file: 'regressionScatter.json',
    data: {
      "title": "广告投入与销量",
      "items": [
        {
          "id": "s1",
          "label": "1 月",
          "value": 12,
          "secondary": 320
        },
        {
          "id": "s2",
          "label": "2 月",
          "value": 18,
          "secondary": 410
        },
        {
          "id": "s3",
          "label": "3 月",
          "value": 25,
          "secondary": 520
        },
        {
          "id": "s4",
          "label": "4 月",
          "value": 30,
          "secondary": 560
        },
        {
          "id": "s5",
          "label": "5 月",
          "value": 38,
          "secondary": 680
        },
        {
          "id": "s6",
          "label": "6 月",
          "value": 44,
          "secondary": 710
        }
      ]
    },
  },
  ControlChart: {
    file: 'controlChart.json',
    data: {
      "title": "灌装重量控制",
      "items": [
        {
          "id": "c1",
          "label": "批1",
          "value": 502
        },
        {
          "id": "c2",
          "label": "批2",
          "value": 498
        },
        {
          "id": "c3",
          "label": "批3",
          "value": 505
        },
        {
          "id": "c4",
          "label": "批4",
          "value": 516
        },
        {
          "id": "c5",
          "label": "批5",
          "value": 499
        },
        {
          "id": "c6",
          "label": "批6",
          "value": 501
        },
        {
          "id": "c7",
          "label": "批7",
          "value": 497
        }
      ]
    },
  },
  SpectralPlot: {
    file: 'spectralPlot.json',
    data: {
      "title": "设备振动频谱",
      "items": [
        {
          "id": "p1",
          "label": "10Hz",
          "value": 6
        },
        {
          "id": "p2",
          "label": "20Hz",
          "value": 12
        },
        {
          "id": "p3",
          "label": "30Hz",
          "value": 48
        },
        {
          "id": "p4",
          "label": "40Hz",
          "value": 18
        },
        {
          "id": "p5",
          "label": "50Hz",
          "value": 9
        },
        {
          "id": "p6",
          "label": "60Hz",
          "value": 5
        }
      ]
    },
  },
  MarginalHistogram: {
    file: 'marginalHistogram.json',
    data: {
      "title": "客户价值分布",
      "items": [
        {
          "id": "m1",
          "label": "1",
          "value": 12,
          "secondary": 30
        },
        {
          "id": "m2",
          "label": "2",
          "value": 24,
          "secondary": 42
        },
        {
          "id": "m3",
          "label": "3",
          "value": 38,
          "secondary": 55
        },
        {
          "id": "m4",
          "label": "4",
          "value": 52,
          "secondary": 48
        },
        {
          "id": "m5",
          "label": "5",
          "value": 66,
          "secondary": 62
        },
        {
          "id": "m6",
          "label": "6",
          "value": 80,
          "secondary": 70
        }
      ]
    },
  },
  ContourDensity: {
    file: 'contourDensity.json',
    data: {
      "title": "门店客流密度",
      "items": [
        {
          "id": "d1",
          "label": "1",
          "value": 10,
          "secondary": 20
        },
        {
          "id": "d2",
          "label": "2",
          "value": 14,
          "secondary": 24
        },
        {
          "id": "d3",
          "label": "3",
          "value": 18,
          "secondary": 28
        },
        {
          "id": "d4",
          "label": "4",
          "value": 40,
          "secondary": 55
        },
        {
          "id": "d5",
          "label": "5",
          "value": 44,
          "secondary": 60
        },
        {
          "id": "d6",
          "label": "6",
          "value": 48,
          "secondary": 52
        },
        {
          "id": "d7",
          "label": "7",
          "value": 70,
          "secondary": 78
        }
      ]
    },
  },
  PowerCurve: {
    file: 'powerCurve.json',
    data: {
      "title": "A/B 实验功效分析",
      "items": [
        {
          "id": "w1",
          "group": "n=500",
          "label": "小效应",
          "value": 0.42
        },
        {
          "id": "w2",
          "group": "n=500",
          "label": "中效应",
          "value": 0.78
        },
        {
          "id": "w3",
          "group": "n=500",
          "label": "大效应",
          "value": 0.96
        },
        {
          "id": "w4",
          "group": "n=2000",
          "label": "小效应",
          "value": 0.8
        },
        {
          "id": "w5",
          "group": "n=2000",
          "label": "中效应",
          "value": 0.99
        },
        {
          "id": "w6",
          "group": "n=2000",
          "label": "大效应",
          "value": 1
        }
      ]
    },
  },
  RocCurve: {
    file: 'rocCurve.json',
    data: {
      "title": "流失预测模型",
      "items": [
        {
          "id": "o1",
          "label": "阈值1.0",
          "value": 0,
          "secondary": 0
        },
        {
          "id": "o2",
          "label": "阈值0.8",
          "value": 0.08,
          "secondary": 0.45
        },
        {
          "id": "o3",
          "label": "阈值0.6",
          "value": 0.2,
          "secondary": 0.68
        },
        {
          "id": "o4",
          "label": "阈值0.4",
          "value": 0.38,
          "secondary": 0.82
        },
        {
          "id": "o5",
          "label": "阈值0.2",
          "value": 0.62,
          "secondary": 0.93
        },
        {
          "id": "o6",
          "label": "阈值0",
          "value": 1,
          "secondary": 1
        }
      ]
    },
  },
  PrecisionRecall: {
    file: 'precisionRecall.json',
    data: {
      "title": "异常检测精度",
      "items": [
        {
          "id": "e1",
          "label": "阈值0.9",
          "value": 0.12,
          "secondary": 0.98
        },
        {
          "id": "e2",
          "label": "阈值0.7",
          "value": 0.3,
          "secondary": 0.94
        },
        {
          "id": "e3",
          "label": "阈值0.5",
          "value": 0.52,
          "secondary": 0.86
        },
        {
          "id": "e4",
          "label": "阈值0.3",
          "value": 0.74,
          "secondary": 0.7
        },
        {
          "id": "e5",
          "label": "阈值0.1",
          "value": 0.95,
          "secondary": 0.42
        }
      ]
    },
  },

  GameBoard: {
    file: 'gameBoard.json',
    data: {
      "title": "五子棋残局 9×9",
      "items": [
        {
          "id": "p1",
          "label": "e5",
          "description": "黑"
        },
        {
          "id": "p2",
          "label": "f5",
          "description": "白"
        },
        {
          "id": "p3",
          "label": "e4",
          "description": "白"
        },
        {
          "id": "p4",
          "label": "f4",
          "description": "黑"
        },
        {
          "id": "p5",
          "label": "d5",
          "description": "黑"
        },
        {
          "id": "p6",
          "label": "g5",
          "description": "白"
        }
      ]
    },
  },
  ChessDiagram: {
    file: 'chessDiagram.json',
    data: {
      "title": "意大利开局",
      "items": [
        {
          "id": "c1",
          "label": "e1",
          "description": "K"
        },
        {
          "id": "c2",
          "label": "d1",
          "description": "Q"
        },
        {
          "id": "c3",
          "label": "c1",
          "description": "B"
        },
        {
          "id": "c4",
          "label": "b1",
          "description": "N"
        },
        {
          "id": "c5",
          "label": "a1",
          "description": "R"
        },
        {
          "id": "c6",
          "label": "e8",
          "description": "k"
        },
        {
          "id": "c7",
          "label": "d8",
          "description": "q"
        },
        {
          "id": "c8",
          "label": "e4",
          "description": "P"
        },
        {
          "id": "c9",
          "label": "e5",
          "description": "p"
        }
      ]
    },
  },
  StandingTable: {
    file: 'standingTable.json',
    data: {
      "title": "秋季联赛积分榜",
      "tableData": {
        "headers": [
          "队伍",
          "赛",
          "胜",
          "平",
          "负",
          "积分"
        ],
        "rows": [
          [
            "星城战队",
            "12",
            "9",
            "2",
            "1",
            "29"
          ],
          [
            "江畔队",
            "12",
            "8",
            "2",
            "2",
            "26"
          ],
          [
            "北岭队",
            "12",
            "7",
            "3",
            "2",
            "24"
          ],
          [
            "云溪队",
            "12",
            "5",
            "3",
            "4",
            "18"
          ]
        ]
      },
      "items": []
    },
  },
  FixtureGrid: {
    file: 'fixtureGrid.json',
    data: {
      "title": "季后赛赛程",
      "items": [
        {
          "id": "f1",
          "group": "半决赛",
          "label": "星城 vs 云溪",
          "description": "周五 19:30"
        },
        {
          "id": "f2",
          "group": "半决赛",
          "label": "江畔 vs 北岭",
          "description": "周六 15:00"
        },
        {
          "id": "f3",
          "group": "决赛",
          "label": "胜者1 vs 胜者2",
          "description": "下周日 19:00",
          "value": 3
        }
      ]
    },
  },
  FormTrend: {
    file: 'formTrend.json',
    data: {
      "title": "两队积分走势",
      "items": [
        {
          "id": "f1",
          "group": "星城战队",
          "label": "第1轮",
          "value": 3
        },
        {
          "id": "f2",
          "group": "星城战队",
          "label": "第2轮",
          "value": 6
        },
        {
          "id": "f3",
          "group": "星城战队",
          "label": "第3轮",
          "value": 7
        },
        {
          "id": "f4",
          "group": "星城战队",
          "label": "第4轮",
          "value": 10
        },
        {
          "id": "f5",
          "group": "江畔队",
          "label": "第1轮",
          "value": 1
        },
        {
          "id": "f6",
          "group": "江畔队",
          "label": "第2轮",
          "value": 4
        },
        {
          "id": "f7",
          "group": "江畔队",
          "label": "第3轮",
          "value": 5
        },
        {
          "id": "f8",
          "group": "江畔队",
          "label": "第4轮",
          "value": 8
        }
      ]
    },
  },
  PossessionBar: {
    file: 'possessionBar.json',
    data: {
      "title": "关键场次控球",
      "items": [
        {
          "id": "p1",
          "group": "第 12 轮",
          "label": "星城战队",
          "value": 34
        },
        {
          "id": "p2",
          "group": "第 12 轮",
          "label": "云溪队",
          "value": 26
        },
        {
          "id": "p3",
          "group": "第 13 轮",
          "label": "星城战队",
          "value": 29
        },
        {
          "id": "p4",
          "group": "第 13 轮",
          "label": "江畔队",
          "value": 31
        }
      ]
    },
  },
  MomentumChart: {
    file: 'momentumChart.json',
    data: {
      "title": "比赛势头变化",
      "items": [
        {
          "id": "m1",
          "label": "10′",
          "value": 30
        },
        {
          "id": "m2",
          "label": "25′",
          "value": -12
        },
        {
          "id": "m3",
          "label": "40′",
          "value": 46
        },
        {
          "id": "m4",
          "label": "55′",
          "value": -38
        },
        {
          "id": "m5",
          "label": "70′",
          "value": 52
        },
        {
          "id": "m6",
          "label": "85′",
          "value": -20
        }
      ]
    },
  },
  ShotChart: {
    file: 'shotChart.json',
    data: {
      "title": "半场射门落点",
      "items": [
        {
          "id": "h1",
          "label": "罚球线",
          "value": 78,
          "secondary": 42,
          "description": "命中"
        },
        {
          "id": "h2",
          "label": "左翼",
          "value": 52,
          "secondary": 60,
          "description": "三分命中"
        },
        {
          "id": "h3",
          "label": "右翼",
          "value": 88,
          "secondary": 30,
          "description": "未中"
        },
        {
          "id": "h4",
          "label": "弧顶",
          "value": 64,
          "secondary": 74,
          "description": "命中"
        },
        {
          "id": "h5",
          "label": "底角",
          "value": 34,
          "secondary": 52,
          "description": "未中"
        },
        {
          "id": "h6",
          "label": "篮下",
          "value": 92,
          "secondary": 56,
          "description": "命中"
        }
      ]
    },
  },
  HeatZone: {
    file: 'heatZone.json',
    data: {
      "title": "跑动热区",
      "items": [
        {
          "id": "z1",
          "group": "后场",
          "label": "左路",
          "value": 32
        },
        {
          "id": "z2",
          "group": "后场",
          "label": "中路",
          "value": 54
        },
        {
          "id": "z3",
          "group": "中场",
          "label": "中路",
          "value": 88
        },
        {
          "id": "z4",
          "group": "中场",
          "label": "右路",
          "value": 47
        },
        {
          "id": "z5",
          "group": "前场",
          "label": "中路",
          "value": 66
        },
        {
          "id": "z6",
          "group": "前场",
          "label": "右路",
          "value": 38
        }
      ]
    },
  },
  RaceLap: {
    file: 'raceLap.json',
    data: {
      "title": "正赛圈速记录",
      "items": [
        {
          "id": "l1",
          "label": "第1圈",
          "value": 96.2
        },
        {
          "id": "l2",
          "label": "第2圈",
          "value": 94.8
        },
        {
          "id": "l3",
          "label": "第3圈",
          "value": 93.9
        },
        {
          "id": "l4",
          "label": "第4圈",
          "value": 95.1
        },
        {
          "id": "l5",
          "label": "第5圈",
          "value": 94.2
        }
      ]
    },
  },

  BalanceSheetChart: {
    file: 'balanceSheetChart.json',
    data: {
      "title": "年末资产负债对照",
      "items": [
        {
          "id": "a1",
          "group": "资产",
          "label": "货币资金",
          "value": 860
        },
        {
          "id": "a2",
          "group": "资产",
          "label": "应收账款",
          "value": 420
        },
        {
          "id": "a3",
          "group": "资产",
          "label": "存货",
          "value": 300
        },
        {
          "id": "a4",
          "group": "资产",
          "label": "设备净值",
          "value": 520
        },
        {
          "id": "l1",
          "group": "负债",
          "label": "应付账款",
          "value": 380
        },
        {
          "id": "l2",
          "group": "负债",
          "label": "短期借款",
          "value": 260
        },
        {
          "id": "l3",
          "group": "负债",
          "label": "长期借款",
          "value": 540
        }
      ]
    },
  },
  CashflowDiagram: {
    file: 'cashflowDiagram.json',
    data: {
      "title": "本季度现金流",
      "items": [
        {
          "id": "c1",
          "group": "经营活动",
          "label": "销售回款",
          "value": 920
        },
        {
          "id": "c2",
          "group": "经营活动",
          "label": "供应商支出",
          "value": -540
        },
        {
          "id": "c3",
          "group": "经营活动",
          "label": "人力支出",
          "value": -320
        },
        {
          "id": "c4",
          "group": "投资活动",
          "label": "设备采购",
          "value": -260
        },
        {
          "id": "c5",
          "group": "筹资活动",
          "label": "新增借款",
          "value": 400
        },
        {
          "id": "c6",
          "group": "筹资活动",
          "label": "还本付息",
          "value": -180
        }
      ]
    },
  },
  CostBreakdown: {
    file: 'costBreakdown.json',
    data: {
      "title": "产品成本构成",
      "items": [
        {
          "id": "s1",
          "label": "原材料",
          "value": 380
        },
        {
          "id": "s2",
          "label": "人工",
          "value": 240
        },
        {
          "id": "s3",
          "label": "制造费用",
          "value": 150
        },
        {
          "id": "s4",
          "label": "物流仓储",
          "value": 90
        },
        {
          "id": "s5",
          "label": "包装",
          "value": 60
        }
      ]
    },
  },
  MarginBridge: {
    file: 'marginBridge.json',
    data: {
      "title": "毛利率桥",
      "items": [
        {
          "id": "m1",
          "label": "收入",
          "value": 1200
        },
        {
          "id": "m2",
          "label": "原材料",
          "value": -380
        },
        {
          "id": "m3",
          "label": "人工",
          "value": -240
        },
        {
          "id": "m4",
          "label": "制造费用",
          "value": -150
        },
        {
          "id": "m5",
          "label": "其他",
          "value": -80
        }
      ]
    },
  },
  BudgetVariance: {
    file: 'budgetVariance.json',
    data: {
      "title": "季度预算执行",
      "items": [
        {
          "id": "b1",
          "label": "市场投放",
          "value": 320,
          "secondary": 300
        },
        {
          "id": "b2",
          "label": "研发支出",
          "value": 410,
          "secondary": 450
        },
        {
          "id": "b3",
          "label": "行政办公",
          "value": 96,
          "secondary": 110
        },
        {
          "id": "b4",
          "label": "差旅费",
          "value": 88,
          "secondary": 80
        }
      ]
    },
  },
  RunwayChart: {
    file: 'runwayChart.json',
    data: {
      "title": "账上现金跑道",
      "items": [
        {
          "id": "r1",
          "label": "1月",
          "value": 1200
        },
        {
          "id": "r2",
          "label": "2月",
          "value": 1120
        },
        {
          "id": "r3",
          "label": "3月",
          "value": 1010
        },
        {
          "id": "r4",
          "label": "4月",
          "value": 930
        },
        {
          "id": "r5",
          "label": "5月",
          "value": 820
        },
        {
          "id": "r6",
          "label": "6月",
          "value": 700
        }
      ]
    },
  },
  BurnRate: {
    file: 'burnRate.json',
    data: {
      "title": "月度净消耗",
      "items": [
        {
          "id": "n1",
          "label": "1月",
          "value": -86
        },
        {
          "id": "n2",
          "label": "2月",
          "value": -92
        },
        {
          "id": "n3",
          "label": "3月",
          "value": -110
        },
        {
          "id": "n4",
          "label": "4月",
          "value": -78
        },
        {
          "id": "n5",
          "label": "5月",
          "value": -95
        },
        {
          "id": "n6",
          "label": "6月",
          "value": -120
        }
      ]
    },
  },
  HeadcountPlan: {
    file: 'headcountPlan.json',
    data: {
      "title": "各部门编制盘点",
      "items": [
        {
          "id": "h1",
          "label": "研发部",
          "value": 42,
          "secondary": 50
        },
        {
          "id": "h2",
          "label": "销售部",
          "value": 28,
          "secondary": 30
        },
        {
          "id": "h3",
          "label": "市场部",
          "value": 12,
          "secondary": 12
        },
        {
          "id": "h4",
          "label": "客户成功",
          "value": 9,
          "secondary": 14
        }
      ]
    },
  },
  CapexTimeline: {
    file: 'capexTimeline.json',
    data: {
      "title": "年度资本开支计划",
      "items": [
        {
          "id": "t1",
          "label": "数据中心扩建",
          "value": 520,
          "description": "Q1"
        },
        {
          "id": "t2",
          "label": "生产线自动化",
          "value": 360,
          "description": "Q2"
        },
        {
          "id": "t3",
          "label": "办公场地装修",
          "value": 180,
          "description": "Q3"
        },
        {
          "id": "t4",
          "label": "测试设备采购",
          "value": 140,
          "description": "Q4"
        }
      ]
    },
  },
  UnitBreakdown: {
    file: 'unitBreakdown.json',
    data: {
      "title": "单客单位经济",
      "items": [
        {
          "id": "u1",
          "label": "客单价",
          "value": 480
        },
        {
          "id": "u2",
          "label": "原料成本",
          "value": 150
        },
        {
          "id": "u3",
          "label": "履约配送",
          "value": 60
        },
        {
          "id": "u4",
          "label": "获客分摊",
          "value": 90
        },
        {
          "id": "u5",
          "label": "单位贡献",
          "value": 180
        }
      ]
    },
  },

  RequirementDiagram: {
    file: 'requirementDiagram.json',
    data: {
      "title": "会员体系需求拆解",
      "items": [
        {
          "id": "e1",
          "label": "会员体系改版",
          "description": "季度级",
          "value": 90
        },
        {
          "id": "s1",
          "label": "等级规则引擎",
          "parentId": "e1",
          "description": "5 档成长值",
          "value": 80
        },
        {
          "id": "s2",
          "label": "权益中心",
          "parentId": "e1",
          "description": "券 + 专享价",
          "value": 70
        },
        {
          "id": "s3",
          "label": "会员报表",
          "parentId": "e1",
          "description": "留存与转化",
          "value": 40
        },
        {
          "id": "t1",
          "label": "等级计算服务",
          "parentId": "s1",
          "value": 60
        },
        {
          "id": "t2",
          "label": "权益发券接口",
          "parentId": "s2",
          "value": 30
        }
      ]
    },
  },
  PortfolioBoard: {
    file: 'portfolioBoard.json',
    data: {
      "title": "Q4 项目组合",
      "items": [
        {
          "id": "p1",
          "group": "立项",
          "label": "智能推荐一期",
          "description": "算法组",
          "value": 85
        },
        {
          "id": "p2",
          "group": "立项",
          "label": "开放平台",
          "description": "平台组",
          "value": 60
        },
        {
          "id": "p3",
          "group": "进行中",
          "label": "会员体系改版",
          "description": "业务组",
          "value": 72
        },
        {
          "id": "p4",
          "group": "进行中",
          "label": "数据看板 2.0",
          "description": "数据组",
          "value": 44
        },
        {
          "id": "p5",
          "group": "已上线",
          "label": "支付中台",
          "description": "交易组",
          "value": 92
        }
      ]
    },
  },
  OkrChart: {
    file: 'okrChart.json',
    data: {
      "title": "本季度 OKR",
      "items": [
        {
          "id": "o1",
          "label": "提升用户活跃与留存"
        },
        {
          "id": "k1",
          "label": "次日留存 ≥ 45%",
          "parentId": "o1",
          "value": 78
        },
        {
          "id": "k2",
          "label": "周活跃提升 20%",
          "parentId": "o1",
          "value": 52
        },
        {
          "id": "o2",
          "label": "构建增长基础设施"
        },
        {
          "id": "k3",
          "label": "实验平台上线",
          "parentId": "o2",
          "value": 90
        },
        {
          "id": "k4",
          "label": "埋点覆盖率 95%",
          "parentId": "o2",
          "value": 35
        }
      ]
    },
  },
  CapacityMatrix: {
    file: 'capacityMatrix.json',
    data: {
      "title": "各团队迭代负载",
      "items": [
        {
          "id": "c1",
          "group": "平台组",
          "label": "迭代 1",
          "value": 85
        },
        {
          "id": "c2",
          "group": "平台组",
          "label": "迭代 2",
          "value": 110
        },
        {
          "id": "c3",
          "group": "平台组",
          "label": "迭代 3",
          "value": 70
        },
        {
          "id": "c4",
          "group": "业务组",
          "label": "迭代 1",
          "value": 95
        },
        {
          "id": "c5",
          "group": "业务组",
          "label": "迭代 2",
          "value": 60
        },
        {
          "id": "c6",
          "group": "业务组",
          "label": "迭代 3",
          "value": 88
        },
        {
          "id": "c7",
          "group": "数据组",
          "label": "迭代 1",
          "value": 50
        },
        {
          "id": "c8",
          "group": "数据组",
          "label": "迭代 2",
          "value": 120
        },
        {
          "id": "c9",
          "group": "数据组",
          "label": "迭代 3",
          "value": 45
        }
      ]
    },
  },
  NowNextLater: {
    file: 'nowNextLater.json',
    data: {
      "title": "增长团队排期",
      "items": [
        {
          "id": "n1",
          "group": "现在",
          "label": "落地页 A/B 实验",
          "description": "本周"
        },
        {
          "id": "n2",
          "group": "现在",
          "label": "推送通道升级",
          "description": "本周"
        },
        {
          "id": "n3",
          "group": "下一步",
          "label": "裂变活动框架",
          "description": "下周起"
        },
        {
          "id": "n4",
          "group": "以后",
          "label": "增长模型中台",
          "description": "下季度"
        }
      ]
    },
  },
  ImpactEffortGrid: {
    file: 'impactEffortGrid.json',
    data: {
      "title": "需求优先级评估",
      "items": [
        {
          "id": "i1",
          "label": "一键登录",
          "value": 82,
          "secondary": 25
        },
        {
          "id": "i2",
          "label": "性能优化",
          "value": 74,
          "secondary": 60
        },
        {
          "id": "i3",
          "label": "深色模式",
          "value": 30,
          "secondary": 45
        },
        {
          "id": "i4",
          "label": "自研报表引擎",
          "value": 40,
          "secondary": 88
        },
        {
          "id": "i5",
          "label": "分享卡片",
          "value": 55,
          "secondary": 15
        }
      ]
    },
  },
  RoadmapSwimlane: {
    file: 'roadmapSwimlane.json',
    data: {
      "title": "下半年产品路线图",
      "items": [
        {
          "id": "r1",
          "group": "客户端",
          "label": "新版首页",
          "description": "Q3"
        },
        {
          "id": "r2",
          "group": "客户端",
          "label": "离线缓存",
          "description": "Q4"
        },
        {
          "id": "r3",
          "group": "服务端",
          "label": "服务网格改造",
          "description": "Q3"
        },
        {
          "id": "r4",
          "group": "服务端",
          "label": "多活容灾",
          "description": "Q4"
        },
        {
          "id": "r5",
          "group": "数据",
          "label": "实时数仓",
          "description": "Q3-Q4"
        }
      ]
    },
  },
  DependencyChain: {
    file: 'dependencyChain.json',
    data: {
      "title": "发版依赖链",
      "items": [
        {
          "id": "d1",
          "label": "配置中心升级"
        },
        {
          "id": "d2",
          "label": "网关灰度能力",
          "parentId": "d1"
        },
        {
          "id": "d3",
          "label": "服务发现切换",
          "parentId": "d1"
        },
        {
          "id": "d4",
          "label": "全量发布",
          "parentId": "d2",
          "description": "依赖灰度"
        }
      ]
    },
  },
  MilestoneTracker: {
    file: 'milestoneTracker.json',
    data: {
      "title": "年度里程碑",
      "items": [
        {
          "id": "m1",
          "label": "架构评审",
          "description": "3 月 · 达成"
        },
        {
          "id": "m2",
          "label": "私有化交付",
          "description": "6 月 · 达成"
        },
        {
          "id": "m3",
          "label": "国际化上线",
          "description": "9 月"
        },
        {
          "id": "m4",
          "label": "百万用户",
          "description": "12 月"
        }
      ]
    },
  },
  ScenarioTree: {
    file: 'scenarioTree.json',
    data: {
      "title": "定价策略推演",
      "items": [
        {
          "id": "r0",
          "label": "新定价"
        },
        {
          "id": "b1",
          "label": "提价 20%",
          "parentId": "r0",
          "description": "概率 40%"
        },
        {
          "id": "b2",
          "label": "维持现价",
          "parentId": "r0",
          "description": "概率 60%"
        },
        {
          "id": "l1",
          "label": "高端用户留存",
          "parentId": "b1",
          "value": 320
        },
        {
          "id": "l2",
          "label": "流失加剧",
          "parentId": "b1",
          "value": -80
        },
        {
          "id": "l3",
          "label": "份额稳定",
          "parentId": "b2",
          "value": 180
        }
      ]
    },
  },

};

export const THEMES = ['clean', 'napkin', 'marker', 'editorial'] as const;
export const PALETTES = [0, 1, 2, 3, 4] as const;

export interface AiCase {
  id: string;
  name: string;
  prompt: string;
  expectedType: DiagramType;
}

/** 真实用户口吻的输入，检验 AI 选型与语义抽取质量。 */
export const AI_CASES: AiCase[] = [
  {
    id: 'ai-process',
    name: '线性流程 → Process',
    prompt: '我们团队的交付流程分五步：先做需求澄清，再出交互稿，然后开发编码，接着测试验收，最后上线发布。',
    expectedType: 'Process',
  },
  {
    id: 'ai-timeline',
    name: '时间推进 → Timeline',
    prompt: '把今年的产品推进按季度排成一条时间线：Q1 完成基础平台，Q2 交付核心功能，Q3 接入生态伙伴，Q4 实现规模化增长。',
    expectedType: 'Timeline',
  },
  {
    id: 'ai-milestone',
    name: '关键节点 → Milestone',
    prompt: '把项目的关键交付节点列成里程碑，每个节点标注时间点：需求冻结、灰度上线、全量发布、能力开放。',
    expectedType: 'Milestone',
  },
  {
    id: 'ai-roadmap',
    name: '版本规划 → Roadmap',
    prompt: '2026 年的产品路线图：Q1 完成基础平台，Q2 交付核心功能，Q3 接入生态伙伴，Q4 实现规模化增长。',
    expectedType: 'Roadmap',
  },
  {
    id: 'ai-table',
    name: '逐项对比 → Table',
    prompt: '请做一张逐项对比表：自研方案和采购方案在性能、成本、落地周期、维护难度四个维度上分别是什么情况？',
    expectedType: 'Table',
  },
  {
    id: 'ai-cycle',
    name: '循环闭环 → Cycle',
    prompt: '数据团队的工作是一个持续循环：采集数据、清洗建模、训练评估、上线监控，然后回到采集环节。',
    expectedType: 'Cycle',
  },
  {
    id: 'ai-architecture',
    name: '分层架构 → Architecture',
    prompt:
      '画一张 AI Agent 系统架构图：左边是用户与外部系统，中间是 AI Agent 核心（内含感知与理解、决策与规划、行动执行、记忆系统四个分组），右边是外部工具与服务，底部横跨一整条基础设施层。',
    expectedType: 'Architecture',
  },
  {
    id: 'ai-bullet',
    name: '实际对目标 → BulletChart',
    prompt: '用子弹图对比本季度几个指标的实际值和目标值：新增用户 820 对 900，付费转化 64% 对 80%，客诉工单 18 对 20。',
    expectedType: 'BulletChart',
  },
  {
    id: 'ai-diverging',
    name: '正负倾向 → DivergingBar',
    prompt: '把问卷各项的满意、一般、不满意人数做成发散条形图：以中立为中轴，满意的往右、不满意的往左。',
    expectedType: 'DivergingBar',
  },
  {
    id: 'ai-honeycomb',
    name: '分类拼图 → Honeycomb',
    prompt: '用蜂巢图展示技术栈的分类构成，每类下面放若干个技术条目。',
    expectedType: 'Honeycomb',
  },
  {
    id: 'ai-correlation',
    name: '指标相关性 → CorrelationMatrix',
    prompt: '用相关矩阵展示曝光、点击、转化、价格四个指标之间的相关系数，正相关和负相关要能区分。',
    expectedType: 'CorrelationMatrix',
  },
];

export interface EdgeCase {
  id: string;
  name: string;
  data: DiagramData;
  expectedType: DiagramType;
}

export const EDGE_CASES: EdgeCase[] = [
  {
    id: 'edge-single',
    name: '单条目流程图',
    expectedType: 'Process',
    data: { title: '单步骤', items: [{ id: 'a', label: '一步' }] },
  },
  {
    id: 'edge-twelve',
    name: '12 条目流程图',
    expectedType: 'Process',
    data: {
      title: '十二条目',
      items: Array.from({ length: 12 }, (_, index) => ({
        id: `i${index}`,
        label: `步骤 ${index + 1}`,
        description: `第 ${index + 1} 步的说明文字`,
      })),
    },
  },
  {
    id: 'edge-long-text',
    name: '超长标签与描述',
    expectedType: 'Process',
    data: {
      title: '超长文本测试',
      items: [
        {
          id: 'a',
          label: '这是一个非常非常长的条目标题用来测试截断行为是否正常工作',
          description: '这也是一段很长的描述文字用于验证换行与截断逻辑是否正确处理各种边界情况下的渲染表现',
        },
      ],
    },
  },
  {
    id: 'edge-mixed-script',
    name: '中英混排',
    expectedType: 'Process',
    data: {
      title: '中英混排 Mixed Script Test',
      items: [
        { id: 'a', label: '需求澄清', description: 'Requirement clarification' },
        { id: 'b', label: 'Design', description: '交互稿与视觉规范' },
        { id: 'c', label: '开发编码', description: 'Implementation' },
      ],
    },
  },
];

/** 架构图参考结构：并列分区 + 2×2 分组 + 纵向清单 + 底部通栏。 */
export const ARCHITECTURE_REFERENCE: Fixture = {
  file: 'architecture-reference.json',
  data: {
    title: 'AI Agent 系统架构',
    items: [],
    archData: {
      zones: [
        {
          id: 'z1',
          label: '用户 / 外部系统',
          groups: [
            {
              id: 'g1',
              label: '',
              items: [
                { id: 'u1', label: '用户' },
                { id: 'u2', label: '对话界面' },
                { id: 'u3', label: '命令行 / API' },
                { id: 'u4', label: 'Webhook' },
              ],
            },
          ],
        },
        {
          id: 'z2',
          label: 'AI Agent 核心',
          groups: [
            {
              id: 'g2',
              label: '感知与理解',
              items: [
                { id: 'p1', label: '输入解析' },
                { id: 'p2', label: '意图识别' },
                { id: 'p3', label: '上下文理解' },
                { id: 'p4', label: '信息抽取' },
              ],
            },
            {
              id: 'g3',
              label: '决策与规划',
              items: [
                { id: 'd1', label: '目标理解' },
                { id: 'd2', label: '任务分解' },
                { id: 'd3', label: '计划生成' },
                { id: 'd4', label: '自我反思' },
              ],
            },
            {
              id: 'g4',
              label: '行动执行',
              items: [
                { id: 'a1', label: '工具调用' },
                { id: 'a2', label: '代码执行' },
                { id: 'a3', label: '检索查询' },
                { id: 'a4', label: '生成回复' },
              ],
            },
            {
              id: 'g5',
              label: '记忆系统',
              items: [
                { id: 'm1', label: '短期记忆' },
                { id: 'm2', label: '长期记忆' },
                { id: 'm3', label: '知识库' },
                { id: 'm4', label: '经验记忆' },
              ],
            },
          ],
        },
        {
          id: 'z3',
          label: '外部工具与服务',
          groups: [
            {
              id: 'g6',
              label: '',
              items: [
                { id: 't1', label: '计算器' },
                { id: 't2', label: '文件读写' },
                { id: 't3', label: '搜索引擎' },
                { id: 't4', label: '代码沙箱' },
              ],
            },
          ],
        },
      ],
      bands: [
        {
          id: 'b1',
          label: '基础设施',
          items: [
            { id: 'i1', label: '向量数据库' },
            { id: 'i2', label: '模型网关' },
            { id: 'i3', label: '缓存' },
            { id: 'i4', label: '可观测性' },
            { id: 'i5', label: '权限与审计' },
          ],
        },
      ],
      edges: [
        { from: 'u2', to: 'p1', label: '输入 / 需求' },
        { from: 'p4', to: 'd1' },
        { from: 'd3', to: 'a3' },
        { from: 'a1', to: 't1' },
        { from: 'a4', to: 'u4', label: '输出 / 响应' },
      ],
    },
  },
};
