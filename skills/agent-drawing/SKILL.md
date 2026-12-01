---
name: agent-drawing
description: 把一段文字描述转成结构化图表并输出 PNG / SVG 图片。当用户说“画个图 / 做张图 / 生成图表 / 流程图 / 架构图 / 时间轴 / 对比表 / 条形图 / 金字塔 / 思维导图 / 可视化这段内容 / 帮我画个示意图”时使用。Use when the user wants to draw, diagram, chart, or visualize text content into an image.
---

# agent-drawing

自然语言 → 结构化图表数据 → SVG → PNG。输出确定、可复现、可读。

## 何时使用

- 用户给了一段描述，希望“画出来”“可视化”“做成图”
- 用户要流程图 / 架构图 / 时间轴 / 对比表 / 条形图 / 金字塔 / 环形图 / 关系图
- 用户要把会议结论、需求、技术方案做成一张图

**不适用**：写实插画、照片、Logo 等需要生成式图像模型的场景。

## 前置检查

首次使用或报错时执行一次：

```bash
agent-draw doctor
```

- `AI Provider` 一项为 ✗ → 说明缺少 API Key。向用户说明需要哪个环境变量（`MY_OPENAI_API_KEY` 或 `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `GOOGLE_GENERATIVE_AI_API_KEY`），由用户自行配置，**不要代填密钥**。
- `PNG 光栅化` 为 ✗ → 改用 `--output xxx.svg` 输出矢量图。

## 主流程

### 第 1 步：判断图表类型

```bash
agent-draw types
```

按用户意图选类型；用户没明说就交给 AI 自动判断，**不要**强行指定：

| 用户表达 | 类型 |
| --- | --- |
| 步骤、流程、阶段、按顺序 | `Process` |
| 循环、闭环、迭代 | `Cycle` |
| 层级、价值分层、顶层到底层 | `Pyramid` |
| 时间点、季度、路线图、里程碑 | `Timeline` |
| 对比、方案 A vs B、逐项比较 | `Table` |
| 数值大小、排名、占比排行 | `Bar` |
| 一个概念拆成若干并列维度 | `Fan` |
| 有分支/判断/回路的流程、关系图 | `Universal` |
| 系统架构、分区分层、模块划分 | `Architecture` |
| 组织结构、汇报关系、层级树 | `OrgChart` |
| 构成占比、模块权重、预算分配 | `Treemap` |
| 辐射式分类、环形层级构成 | `Sunburst` |
| 横向层级、分类拆解 | `TreeHorizontal` |
| 发散思考、知识拆解 | `MindMap` |
| 逐层拆解、目录结构 | `Icicle` |
| 任务流转、看板、状态分布 | `Kanban` |
| 跨角色流程、审批链路 | `Swimlane` |
| 优势劣势、机会威胁 | `Swot` |
| 宏观环境、政策经济 | `Pest` |
| 折线趋势、时间序列 | `Line` |
| 面积趋势、构成随时间 | `Area` |
| 分布、相关性 | `Scatter` |
| 分组对比 | `GroupedBar` |
| 累计贡献、帕累托 | `Pareto` |
| 多维评分、能力雷达 | `Radar` |
| 转化漏斗、流失 | `Funnel` |
| 流量去向、转化路径 | `Sankey` |
| 群体迁移、关联强度 | `Chord` |
| 时序交互、调用顺序 | `SequenceDiagram` |
| 状态流转、订单状态 | `StateMachine` |
| 数据模型、表关系 | `ErDiagram` |
| 系统拓扑、服务依赖 | `NetworkTopology` |
| 项目排期、任务进度 | `Gantt` |
| 关键节点、里程碑节点 | `Milestone` |
| 版本规划、季度路线 | `Roadmap` |
| 模块依赖、调用链依赖 | `DependencyGraph` |
| 分类拼图、六边形构成 | `Honeycomb` |
| 变量相关性、指标联动 | `CorrelationMatrix` |
| 满意度、正负倾向分布 | `DivergingBar` |
| 实际值对目标值、达成度 | `BulletChart` |
| 多组数值微对比 | `DotPlot` |
| 交叉构成、渠道结构 | `Marimekko` |
| 投入产出排序、四象限取舍 | `PriorityMatrix` |
| 行情、开高低收 | `Kline` |
| 区间、误差范围 | `RangeBar` |
| 方案对比卡 | `CompareCards` |
| OKR、目标达成看板 | `GoalBoard` |
| 跨阶段流转、构成迁移 | `Alluvial` |
| 集合交集、包含关系 | `Venn` |
| 核心指标、成果汇报 | `KpiCard` |
| 完成度、达成率 | `ProgressRing` |
| 结论强调、观点引用 | `QuoteCard` |

### 第 2 步：渲染

```bash
agent-draw render "<用户的原始描述>" -o ./diagrams/<slug>.png --json
```

- `--json` 输出 `{ ok, type, title, files[] }`，便于解析文件路径。
- `-o` 的扩展名决定格式：`.png` 出位图，`.svg` 出矢量图。
- 输出目录不存在会自动创建。

### 第 2.5 步：排版不够合适时

默认排版由内容规模决定。若用户明确提出排版要求（更紧凑、纵向排、重点突出、某块更大），用布局意图参数重渲染：

```bash
agent-draw layout                    # 查看完整词表
agent-draw render --from data.json -o out.png --density compact --emphasis b
```

| 参数 | 取值 | 何时用 |
| --- | --- | --- |
| `--density` | `compact` / `balanced` / `spacious` | 条目多、画面挤；或想让内容松快些 |
| `--direction` | `horizontal` / `vertical` | 想让主干横向铺开或纵向推进（流程图 / 时间轴 / 通用关系图） |
| `--emphasis` | 条目 id，逗号分隔 | 用户点名要突出的条目 |
| `--node-size` | `id=width[,height]` | 个别条目需要明显更大或更小时 |

`--emphasis` / `--node-size` 的 id 必须来自条目的 `id` 字段。没有把握时不要传——默认排版已经适配了内容规模。

### 第 3 步：交付

1. 用 Read 工具读取生成的 PNG，向用户展示图片。
2. 告知文件绝对路径、使用的图表类型。
3. 若 AI 选的类型与用户意图不符，在回复中说明并给出 `--type` 重渲染的命令。

## 参数速查

| 参数 | 说明 |
| --- | --- |
| `-o, --output <path>` | 输出路径；缺省时把 SVG 打到 stdout |
| `--from <file>` | 从 JSON 读结构化数据，跳过 AI |
| `-t, --type <type>` | 强制图表类型 |
| `--theme <id>` | `clean`（默认）/ `napkin`（手绘）/ `marker`（马克笔）/ `editorial`（衬线） |
| `--palette <0-4>` | 配色方案索引 |
| `--width / --height <px>` | 画布尺寸，默认 1280×720 |
| `--png-width <px>` | PNG 输出宽度，按比例缩放 |
| `--font-family <stack>` / `--font-cjk-family <stack>` | 覆盖拉丁 / 中文字体栈 |
| `--font-dir <dir>` | 额外字体目录（手写体 / 特殊字形时使用） |
| `--text-behavior <mode>` | `truncate`（默认）/ `shrink` / `wrap` |
| `--seed <n>` | 手绘抖动的随机种子，同种子同结果 |
| `--no-title` | 不画标题 |
| `--density` | 整体疏密：`compact` / `balanced` / `spacious` |
| `--direction` | 主流向：`horizontal` / `vertical` |
| `--emphasis` | 突出的条目 id，逗号分隔，可重复 |
| `--transparent` | 透明底：PNG 与 SVG 都不画背景 |
| `--border <px>` | 内容区额外留白（画布尺寸不变） |
| `--embed-fonts` | SVG 内嵌拉丁字体：换台机器打开不掉字 |
| `--embed-data` | PNG 内嵌结构化数据：图片同时是源文件 |
| `--node-size` | 节点尺寸档位 `id=width[,height]`，可重复 |
| `--provider / --model` | 指定 AI provider 与模型 |
| `--json` | 机器可读输出 |

## 直接传结构化数据

已经整理好结构时，跳过 AI：

```bash
agent-draw render --from ./data.json -o ./diagrams/out.png --json
```

`data.json` 两种形态都接受：

```json
{ "type": "Process", "data": { "title": "...", "items": [{ "id": "a", "label": "构思" }] } }
```

或裸数据（此时用 `--type` 指定类型）：

```json
{ "title": "...", "items": [{ "id": "a", "label": "构思", "description": "..." }] }
```

字段语义：`label` 是主标题（≤12 字），`description` 是补充说明（≤20 字），`value` 数值（Bar / Treemap / Sunburst 用），`group` 分组（Table 用），`parentId` 上级节点 id（OrgChart / Treemap / Sunburst 用），`tableData` 表格（Table 用），`graphData` 节点与边（Universal 用），`archData` 分区与分组（Architecture 用）。

用户给你一张图并想改内容时，先把内嵌数据取回来（仅 `--embed-data` 生成的 PNG 有）：

```bash
agent-draw extract ./diagrams/chart.png -o ./recovered.json
```

取回的 JSON 就是上面的 `{ type, data }` 形态，改完用 `render --from` 重渲染。

`archData` 形态：

```json
{
  "type": "Architecture",
  "data": {
    "title": "系统架构",
    "archData": {
      "zones": [
        { "id": "z1", "label": "用户 / 外部系统",
          "groups": [{ "id": "g1", "label": "", "items": [{ "id": "u1", "label": "用户" }] }] },
        { "id": "z2", "label": "核心服务",
          "groups": [{ "id": "g2", "label": "感知层", "items": [{ "id": "p1", "label": "输入解析" }] }] }
      ],
      "bands": [{ "id": "b1", "label": "基础设施", "items": [{ "id": "i1", "label": "模型服务" }] }],
      "edges": [{ "from": "u1", "to": "p1", "label": "输入" }]
    }
  }
}
```

`zones` 是并列分区（从左到右），每个 zone 内用 `groups` 划分能力块，`label` 留空表示该分组只是并列清单；`bands` 是横跨整幅的底部层；`edges` 是条目之间的调用关系。

排布由程序推断，通常不用指定：`zone.columns` 是分区内分组的列数（1~2 个分组纵向堆叠，3 个以上排成接近方形的网格，如 4 个排 2×2）；`group.columns` 是组内条目的列数（默认纵向清单；画布高度不够放不下时，程序会把最高分区自动排成矩阵）。这两个字段写了就以写的为准，且不会被程序改动。

每个条目可带 `icon`（lucide 小写连字符名，如 `database` / `server` / `brain` / `user` / `search`），卡片左侧会显示该图标；不写则按条目语义自动推断（数据库→database、服务→server、命令行→terminal、记忆→history）。内置子集约 213 个常用图标（`src/core/theme/icons.ts`），名字不在子集里会逐级去尾段匹配（`scan-text` → `scan`），匹配不到则不显示图标，不会报错。文字放不下时先折成两行、再降字号（最低 11px）、最后截断加省略号，图标始终保留。

## MCP 方式

配置 MCP Server 后，直接调用工具，无需 Bash：

```json
{
  "mcpServers": {
    "agent-draw": {
      "command": "npx",
      "args": ["-y", "agent-draw", "mcp"]
    }
  }
}
```

四个工具：`render_diagram`（渲染）、`extract_diagram`（取回内嵌数据）、`list_diagram_types`（类型清单与布局词表）、`list_themes`（主题清单）。

`render_diagram` 参数：`text` 或 `data`（二选一）、`type`、`layout`、`theme`、`palette`、`width`、`height`、`outputPath`、`format`、`embedData`、`embedFonts`、`transparent`、`border`。返回 `{ type, title, files: [{ path, format, bytes }] }`；未给 `outputPath` 时写入系统临时目录。

`extract_diagram` 参数：`path`（PNG 路径）。返回 `{ type, data }` —— 与 `render --from` 接受的 JSON 同形，改完直接重渲染。

## 错误诊断

报错分两类：**数据不可用**（数据本身或取数据的准备有问题）与**排版失败**（几何算不出来）。分类前缀在 CLI 输出里以 `[数据不可用]` / `[排版失败]` 给出，MCP 里写成「渲染失败（数据不可用）」。先看分类再对症下药。

| 症状 | 分类 | 根因 | 修复 |
| --- | --- | --- | --- |
| `未找到可用的 AI provider` | 数据不可用 | 没有配置任何 API Key | 让用户设置对应环境变量后重试 |
| `provider xxx 缺少必要的环境变量` | 数据不可用 | 指定了 `--provider` 但凭据不全 | 补齐该 provider 的 Key，或去掉 `--provider` 让其自动选择 |
| `AI 结构化抽取失败` | 数据不可用 | 网络不通、额度耗尽、模型不可用 | 用 `--provider` / `--model` 换模型重试 |
| `没有可绘制的内容` | 数据不可用 | 模型返回空数据 | 换更具体的描述，或用 `--type` 指定类型 |
| `桑基图存在环` / `层级数据无法构成树` | 排版失败 | 数据里的关系成环，几何算不出流向 | 改数据去掉回路，或换用别的图表类型 |
| `PNG 导出需要 @resvg/resvg-js` | 可选原生依赖未安装 | 改用 `-o out.svg` |
| 中文显示为方块 | 系统缺中文字体 | 加 `--font-dir /path/to/fonts`，或改用 `clean` 主题 |
| 图片文字被截断 | 标签过长 | 缩短描述，或用 `--text-behavior shrink` |

`--json` 输出里的 `repairs` 段记录数据被自动修过的地方（补了几个 id、裁了几处文本、丢了几个悬空边）。非零说明模型给的数据不干净，值得回头看一眼描述。

## 清理

生成的图片留在 `./diagrams/` 下，由用户决定是否保留；不要自动删除用户文件。临时文件在系统临时目录的 `agent-draw/` 下，可安全清理。
