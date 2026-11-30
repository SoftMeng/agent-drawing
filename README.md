# agent-draw

**把一段话，变成一张结构清晰的图表。**

`agent-draw` 读懂你的描述，抽取成结构化图表数据，渲染成 PNG / SVG。
同一套核心库同时提供 **CLI**、**MCP Server** 与 **Claude Code Skill** 三种入口。

```bash
agent-draw render "产品开发生命周期：构思 → 设计 → 开发 → 测试 → 部署" -o lifecycle.png
```

```
✓ Process · 产品开发生命周期
  输出  lifecycle.png  (png, 34.2 KB)
```

---

## 为什么是它

| | |
| --- | --- |
| **可复现** | 同输入同输出。手绘抖动由 `--seed` 决定，不用 `Math.random()` |
| **不依赖浏览器** | 纯 Node 渲染 SVG，再由 resvg 光栅化。无 headless 浏览器、无 DOM |
| **文字不丢** | 自建字宽度量与折行引擎，中英文混排不溢出、不截断成方块 |
| **中英双语** | 拉丁与 CJK 分列字体栈，各用各的字形 |
| **三种接入** | 命令行、MCP 协议、Claude Code Skill，同一份核心 |
| **布局外包** | 图布局交给 Graphviz、树布局交给 d3-hierarchy、矩阵布局自研比例解算；引擎只出几何，画面全是我们的 |

---

## 安装

```bash
npm install -g agent-draw
agent-draw doctor        # 环境自检
```

`doctor` 会检查 Node 版本、AI 凭据、PNG 光栅化依赖与系统字体。

### 配置 AI 凭据

默认走 OpenAI 兼容端点（代理优先，标准变量名兜底）：

```bash
export MY_OPENAI_PROXY_URL=https://api.minimaxi.com/v1   # 端点
export MY_OPENAI_API_KEY=...                              # 密钥
export MY_OPENAI_MODEL_NAME=MiniMax-M3                    # 模型
```

也可用 `OPENAI_API_KEY` / `OPENAI_BASE_URL` 兜底。另外两个 provider 随时可用：

```bash
export ANTHROPIC_API_KEY=...                       # Claude
export GOOGLE_GENERATIVE_AI_API_KEY=...            # Gemini
```

也可用 `AGENT_DRAW_PROVIDER` 与 `AGENT_DRAW_MODEL` 指定默认 provider 与模型。

---

## 命令

```bash
agent-draw render "<描述>"        # 渲染（文本 → AI → 图表 → 图片）
agent-draw types                  # 图表类型清单
agent-draw layout                 # 布局意图词表
agent-draw themes                 # 主题、配色、字体
agent-draw providers              # AI provider 与凭据状态
agent-draw doctor                 # 环境自检
agent-draw mcp                    # 以 stdio 启动 MCP Server
```

### 图表类型

完整清单随代码派生：`agent-draw types` 与 MCP 的 `list_diagram_types` 同源。

| 家族 | 类型 |
| --- | --- |
| 流程与图 | `Process` `Cycle` `Fan` `Universal` `StateMachine` `SequenceDiagram` `ErDiagram` `NetworkTopology` `ArcDiagram` `DependencyGraph` |
| 层次与树 | `OrgChart` `TreeHorizontal` `MindMap` `Dendrogram` `DecisionTree` `Icicle` `Treemap` `Sunburst` `BubbleHierarchy` `Pyramid` |
| 矩阵与看板 | `Architecture` `Kanban` `Swimlane` `Swot` `Pest` `ProsCons` `FeatureGrid` `BusinessModelCanvas` `NetworkMatrix` `CorrelationMatrix` `Honeycomb` `GoalBoard` `Table` |
| 轴与统计 | `Bar` `Line` `MultiLine` `Area` `StackArea` `StackedBar` `StackedBarHorizontal` `StackedBarPercent` `StepLine` `GroupedBar` `Waterfall` `Histogram` `BoxPlot` `Violin` `Dumbbell` `Tornado` `StripPlot` `PopulationPyramid` `Quadrant` `DualAxis` `Pareto` `SlopeChart` `Radar` `MultiRadar` `Heatmap` `CalendarHeatmap` `Scatter` `Bubble` `BubbleScatter` `Lollipop` `Gauge` `Funnel` `Waffle` `Benchmark` `CumulativeArea` `Burndown` `Kline` `RangeBar` `DivergingBar` `BulletChart` `DotPlot` `Marimekko` `PriorityMatrix` |
| 环形与放射 | `Pie` `Donut` `Rose` `Wheel` `Flower` `RadialBar` |
| 关系与流 | `Sankey` `Chord` `Fishbone` `Alluvial` |
| 集合与演进 | `Venn` `BumpChart` |
| 质量与诊断 | `ConfusionMatrix` |
| 文本与卡片 | `QuoteCard` `KpiCard` `ProgressRing` `ProgressList` `Sparkline` `CompareCards` |
| 计划与时间 | `Timeline` `TimelineVertical` `Gantt` `Roadmap` `Milestone` |

### 常用参数

| 参数 | 说明 |
| --- | --- |
| `-o, --output <path>` | 输出路径；`.png` 出位图，`.svg` 出矢量图。缺省时 SVG 打到 stdout |
| `--from <file>` | 从 JSON 读结构化数据，跳过 AI |
| `-t, --type <type>` | 强制图表类型 |
| `--theme <id>` | `clean`（默认）/ `napkin`（手绘）/ `marker`（马克笔）/ `editorial`（衬线） |
| `--palette <0-4>` | 配色方案 |
| `--width / --height <px>` | 画布尺寸，默认 1280×720 |
| `--png-width <px>` | PNG 输出宽度，按比例缩放 |
| `--font-dir <dir>` | 额外字体目录 |
| `--text-behavior <mode>` | `truncate`（默认）/ `shrink` / `wrap` |
| `--seed <n>` | 手绘抖动的随机种子 |
| `--no-title` | 不画标题 |
| `--json` | 机器可读输出 |

### 布局意图

排版不必写死。AI 会按内容给出布局意图，人工也可以直接指定语义档位：

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| `--density` | `compact` / `balanced` / `spacious` | 整体疏密 |
| `--direction` | `horizontal` / `vertical` | 主流向 |
| `--emphasis` | 条目 id，逗号分隔，可重复 | 突出重点条目 |
| `--node-size` | `id=width[,height]`，可重复 | 个别节点的尺寸档位 |

```bash
agent-draw render --from data.json -o out.png --density compact --emphasis b
agent-draw render --from data.json -o out.png --node-size a=wide,tall
```

优先级：命令行参数 > 数据里的 `layout` 字段 > 默认排版。不给任何意图时，输出与默认排版完全一致。

### 脚本化

```bash
agent-draw render --from data.json -o out.png --json
```

```json
{
  "ok": true,
  "type": "Process",
  "title": "产品开发生命周期",
  "files": [{ "path": "/abs/out.png", "format": "png", "bytes": 33523 }]
}
```

失败时退出码非 0，`--json` 下输出 `{ "ok": false, "code": "...", "message": "...", "hint": "..." }`。

---

## MCP Server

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

工具：

- `render_diagram` — 传 `text` 或 `data`，返回生成文件的绝对路径；可带 `layout` 布局意图
- `list_diagram_types` — 图表类型清单与布局词表
- `list_themes` — 主题、配色、字体清单

---

## Claude Code Skill

把 `skills/agent-drawing/SKILL.md` 装到任一位置：

```bash
mkdir -p ~/.claude/skills/agent-drawing
cp skills/agent-drawing/SKILL.md ~/.claude/skills/agent-drawing/
```

之后在 Claude Code 里说「把这几步画成流程图」即可触发。

---

## 作为库使用

```ts
import { drawFromText, drawToFile } from 'agent-draw';

const result = await drawFromText('用户增长的四阶段');
await drawToFile(result, 'growth.png');
```

---

## 架构

```
CLI  /  MCP
     │
     ▼
  core.draw ──────► ai.extract ──► provider（Anthropic / Gemini / OpenAI 兼容）
     │
     ▼
  core.render ────► charts/*  ──► primitives + layout/engines + text + shape
     │
     ▼
  core.export ────► SVG ──► resvg ──► PNG
```

```
src/
├── core/
│   ├── types.ts          领域类型
│   ├── draw.ts           端到端编排
│   ├── render.ts         数据 → SVG
│   ├── normalize.ts      数据清洗与按数据形态兜底
│   ├── ai/               provider 抽象、提示词、结构化 schema
│   ├── charts/           图表类型各占一个文件，清单由 registry 派生
│   ├── layout/           布局词表与意图解析
│   │   └── engines/      布局引擎：Graphviz / 矩阵 / d3-hierarchy 适配器
│   ├── primitives/       最小设计粒度：节点、连线、点、带、标题、文档
│   ├── design/           设计度量：间距、字号、圆角、线宽、内容区
│   ├── text/             字宽度量、折行、SVG 文本
│   ├── shape/            手绘与规范形状路径
│   ├── theme/            主题、配色、字体栈
│   └── export/           SVG 落盘、PNG 光栅化
├── cli/                  commander 命令集
├── mcp/                  MCP Server
└── index.ts              库入口
```

新增一种图表类型 = 一个新文件。类型清单、目录、AI 提示词、CLI/MCP 枚举全部由它自动派生。

几何按目标画布直接推导，不做事后缩放 —— 字号恒定，8 张图共用同一套留白与字号阶。

---

## 开发

```bash
npm install
npm run dev -- render --from tests/fixtures/process.json -o out.png
npm test
npm run typecheck
npm run build
```

### E2E 测试

```bash
npm run build
npm run test:e2e -- --round "第10轮测试" --compare "第9轮测试"
```

产物落盘到 `docs/e2e测试产物/第N轮测试/`：本轮报告（README.md）、机器可读结果（报告.json）、图像与数据产物（产物/）、原始命令日志（日志/）。`--round` 必须显式给出 —— 轮次目录会被清空重建，跑错名字会覆盖已有归档。`--compare` 指向已归档轮次做差异对比；`--skip-ai` 跳过真实模型调用，只跑确定性场景。

---

## 许可

MIT
