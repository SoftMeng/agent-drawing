<div align="center">

# agent-draw

**把一段话，变成一张结构清晰的图表。**

![](https://img.shields.io/npm/v/agent-draw?style=flat-square&color=0969DA)
![](https://img.shields.io/badge/charts-200%20%E7%A7%8D-FF6E54?style=flat-square)
![](https://img.shields.io/node/v/agent-draw?style=flat-square&color=339933)
![](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![](https://img.shields.io/npm/l/agent-draw?style=flat-square)
![](https://img.shields.io/github/stars/SoftMeng/agent-drawing?style=flat-square&color=F9C842)

🗣️ 一句话 · 🎨 400 种图表 · ⚡ PNG / SVG · 🔌 CLI / MCP / Skill

<br/>

<img src="docs/assets/hero-architecture.png" alt="现代 Web 应用分层架构" width="88%" />

<sub>↑ 现代 Web 应用分层架构 —— 由一句话描述直接生成</sub>

</div>

---

`agent-draw` 读懂自然语言描述，抽取成结构化图表数据，渲染为 PNG / SVG。

无浏览器、无页面 UI，纯 Node 渲染。同一份核心库以三种形态交付 —— 装上任意一种，就能在 Claude Code 里按一句话要求拿到一张结构清晰、可复现的图表。

```bash
agent-draw render "产品开发生命周期：构思 → 设计 → 开发 → 测试 → 部署" -o lifecycle.png
```

```
✓ Process · 产品开发生命周期
  输出  lifecycle.png  (png, 34.2 KB)
```

**目录**

- [核心亮点](#-核心亮点-features)
- [效果展示](#-效果展示-demo-gallery)
- [前置依赖](#-前置依赖-requirements)
- [快速上手](#-快速上手-quick-start)
- [配置说明](#-配置说明-configuration)
- [架构总览](#-架构总览-architecture)
- [开发与调试](#-开发与调试-development)
- [常见问题](#-常见问题-faq)
- [参与贡献](#-参与贡献-contributing)
- [许可证](#-许可证-license)

---

## ✨ 核心亮点 Features

| | |
| --- | --- |
| 🗣️ **自然语言驱动** | 一句话描述，AI 抽取为结构化数据，图表类型自动判断 |
| 📊 **400 种图表类型** | 流程、层次、矩阵、统计、环形、关系、卡片、时间线、分布、网络、极坐标、流向、文本、商业、UML、方法论、多维、金融、地理、工程、版本四十大家族 |
| 🎨 **4 套主题 × 5 组配色** | `clean` 极简 / `napkin` 手绘 / `marker` 马克笔 / `editorial` 衬线 |
| 🔌 **三种接入形态** | CLI · MCP Server · Claude Code Skill，共用同一份核心 |
| 📐 **文字感知排版** | 随包 OFL 字体真实字宽度量 + 原生 SVG 文本，中英混排不溢出、不截断 |
| 🎯 **可复现输出** | 同输入同输出，手绘抖动由 `--seed` 决定，渲染层是纯函数 |
| 🧠 **AI 驱动布局** | Agent 只给语义意图（疏密 / 方向 / 重点），像素级排版由代码保证成立 |
| 🏗️ **成熟生态底座** | Graphviz · d3-hierarchy · resvg · Vercel AI SDK，不造轮子 |

<details>
<summary><b>📋 完整图表类型清单（400 种）</b></summary>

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
| 分布与统计 | `Beeswarm` `ECDF` `Ridgeline` `Raincloud` `BoxPlotHorizontal` `ViolinHorizontal` `HexBin` `RugPlot` `ConfidenceInterval` `AreaRange` |
| 关系与网络 | `ForceGraph` `BipartiteGraph` `MetroMap` `RadialTree` `ClusterGraph` `InfluenceMap` `TopicMap` `ValueNetwork` `LinkStrength` `NeighborhoodGraph` |
| 时间与节奏 | `Burnup` `CumulativeFlow` `ThroughputChart` `CycleTimeScatter` `DurationChart` `ActivityStrip` `SeasonalityHeatmap` `ReleaseTimeline` `TimeBudget` `WaitTimeChart` |
| 层级与树（扩展） | `CirclePacking` `IndentedTree` `NestedOutline` `DepthHistogram` `BranchBalance` `TreeCompare` `HierarchicalFlow` `AncestorPath` `TreemapCompare` `TreeTable` |
| 矩阵与网格 | `MosaicPlot` `CohortMatrix` `HeatTable` `ContingencyTable` `MatrixDiff` `BubbleMatrix` `PairMatrix` `CalendarCompare` `DensityMatrix` `GridMap` |
| 卡片与信息 | `StatTiles` `Checklist` `StepCards` `TeamRoster` `ContactCard` `QuoteWall` `PricingTable` `FeatureCompare` `SpecSheet` `VersionMatrix` |
| 极坐标与径向 | `PolarArea` `RadialStackedBar` `RadialLine` `Windmill` `Pinwheel` `SpiralChart` `ClockChart` `RadialProgress` `GaugeMulti` `SemiGauge` |
| 流向与桑基 | `SankeyCircular` `FlowStream` `StageFlow` `RiverFlow` `GradientFlow` `SankeyCompare` `FlowRibbon` `ArcFlow` `StreamGraph` `TransitFlow` |
| 文本与语义 | `WordCloud` `TagCloud` `KeywordMap` `SentimentStrip` `TermCompare` `ConceptMap` `AffinityMap` `HighlightCard` `NarrativeArc` `TopicDrift` |
| UML 与软件建模 | `ClassDiagram` `ObjectDiagram` `ComponentDiagram` `DeploymentDiagram` `PackageDiagram` `ActivityDiagram` `UseCaseDiagram` `DataFlowDiagram` `C4ContextDiagram` `BlockDiagram` |
| 流程方法论 | `BpmnFlow` `UserJourney` `ServiceBlueprint` `SipocDiagram` `RaciMatrix` `ValueStreamMap` `BracketMap` `StoryBoard` `IntegrationPlan` `DecisionTable` |
| 多维与高维 | `ParallelCoordinates` `ParallelSets` `ScatterMatrix` `SmallMultiples` `TernaryPlot` `AndrewsPlot` `GlyphPlot` `Biplot` `BubbleLegend` `ProfileChart` |
| 金融行情 | `VolumeBars` `DepthChart` `EquityCurve` `DrawdownCurve` `PayoffDiagram` `ForecastBand` `RiskReturnScatter` `PortfolioAllocation` `YieldCurve` `OrderBookDepth` |
| 工程交付与运维 | `PipelineFlow` `DeploymentTopology` `IncidentTimeline` `SloDashboard` `ErrorBudget` `CapacityPlan` `ServiceMesh` `EnvMatrix` `ChangeHeatmap` `DependencyDepth` |
| 商业与增长 | `RetentionCurve` `CohortCurve` `RevenueBridge` `FunnelCompare` `UnitEconomics` `PricingLadder` `ChurnWaterfall` `GrowthStage` `MarketShare` `KpiScorecard` |
| 地理与空间 | `RouteMap` `ContourPlot` `TerrainProfile` `FlowMap` `CoverageMap` `FloorPlan` `SitePlan` `JourneyLine` `ZoneChoropleth` `ElevationBand` |
| 版本与代码 | `GitGraph` `ReleaseTrain` `FeatureFlags` `ChangelogTimeline` `CodeCoverage` `ApiDependency` `TechDebtMap` `MigrationPlan` `PerfBudget` `TestPyramid` |
| 健康与生命 | `SleepStages` `VitalsPanel` `GlucoseCurve` `HeartRateZones` `MedicationSchedule` `SymptomsHeatmap` `GrowthCurve` `DosageTimeline` `RecoveryPath` `LabRanges` |
| 教育与能力 | `SkillTree` `LearningPath` `GradeDistribution` `CompetencyMatrix` `CurriculumMap` `StudyPlan` `ExamScorecard` `ConceptLadder` `ProgressReport` `PeerCompare` |
| 供应链与物流 | `SupplyNetwork` `InventoryHeatmap` `ShippingMatrix` `LeadTimeWaterfall` `CapacityBalance` `WarehouseLayout` `RouteSchedule` `FillRateChart` `BullwhipChart` `ColdChain` |
| 社交与传播 | `CommunityGraph` `CentralityRank` `CascadeTree` `InfluencePath` `SentimentNetwork` `FollowerGrowth` `EngagementFunnel` `ViralLoop` `MentionStream` `NetworkDensity` |
| 伪三维与等距 | `IsometricBar` `Bar3D` `IsoCube` `StaircaseChart` `StepPyramid` `LayerStack` `IsoMap` `CubeGrid` `TerraceChart` `PrismChart` |
| 象形与符号 | `PictogramBar` `IconArray` `IsotypeChart` `PictoFraction` `EmojiRating` `FaceChart` `SymbolMap` `StickerSheet` `BadgeWall` `AvatarStrip` |
| 进度与水量 | `LiquidChart` `Thermometer` `BatteryChart` `FuelGauge` `Speedometer` `OdometerChart` `PressureGauge` `HumidityBar` `TankLevel` `LoadBar` |
| 对抗与排名 | `VersusCard` `BeforeAfter` `DiffHighlight` `SplitBar` `StackedCompare` `RankingPodium` `RankList` `MatchBracket` `TournamentTree` `FormGuide` |
| 设计系统与规格 | `ColorPalette` `TypeScale` `SpacingScale` `RadiusScale` `IconGrid` `ComponentStates` `MockupFrame` `ThumbnailGrid` `LensChart` `MagnifierChart` |
| 科学统计 | `QqPlot` `ResidualPlot` `RegressionScatter` `ControlChart` `SpectralPlot` `MarginalHistogram` `ContourDensity` `PowerCurve` `RocCurve` `PrecisionRecall` |
| 棋盘与赛事 | `GameBoard` `ChessDiagram` `StandingTable` `FixtureGrid` `FormTrend` `PossessionBar` `MomentumChart` `ShotChart` `HeatZone` `RaceLap` |
| 财务报表 | `BalanceSheetChart` `CashflowDiagram` `CostBreakdown` `MarginBridge` `BudgetVariance` `RunwayChart` `BurnRate` `HeadcountPlan` `CapexTimeline` `UnitBreakdown` |
| 需求与规划 | `RequirementDiagram` `PortfolioBoard` `OkrChart` `CapacityMatrix` `NowNextLater` `ImpactEffortGrid` `RoadmapSwimlane` `DependencyChain` `MilestoneTracker` `ScenarioTree` |
</details>

---

## 🖼️ 效果展示 Demo Gallery

以下图片均由本仓库真实渲染产出，源 JSON 与之同存于 [`docs/assets/`](docs/assets/)，可一条命令复现：

```bash
agent-draw render --from docs/assets/gallery-sankey.json --type Sankey -o sankey.png
```

| | |
| --- | --- |
| ![](docs/assets/gallery-architecture.png)<br>*分层架构 · Architecture* | ![](docs/assets/gallery-roadmap.png)<br>*产品路线图 · Roadmap* |
| ![](docs/assets/gallery-table.png)<br>*方案对比 · Table* | ![](docs/assets/gallery-cycle.png)<br>*工作循环 · Cycle* |
| ![](docs/assets/gallery-mindmap.png)<br>*新品上市思路 · MindMap* | ![](docs/assets/gallery-sankey.png)<br>*用户流量去向 · Sankey* |
| ![](docs/assets/gallery-timeline.png)<br>*事件时间轴 · Timeline* | ![](docs/assets/gallery-radar.png)<br>*平台能力画像 · Radar* |
| ![](docs/assets/gallery-heat-table.png)<br>*时段热力 · HeatTable* | ![](docs/assets/gallery-pricing-table.png)<br>*定价对照 · PricingTable* |
| ![](docs/assets/gallery-polar-area.png)<br>*渠道构成 · PolarArea* | ![](docs/assets/gallery-gradient-flow.png)<br>*能量传递 · GradientFlow* |
| ![](docs/assets/gallery-word-cloud.png)<br>*讨论热词 · WordCloud* | ![](docs/assets/gallery-revenue-bridge.png)<br>*营收桥 · RevenueBridge* |

---

## 📋 前置依赖 Requirements

| 依赖 | 要求 |
| --- | --- |
| Node.js | ≥ 20 |
| AI 凭据 | 任选其一：OpenAI 兼容端点 / Anthropic / Gemini 的 API Key |
| PNG 光栅化 | `@resvg/resvg-js` 为可选原生依赖，`npm install` 自动安装；不可用时自动降级为 SVG 输出 |

> [!IMPORTANT]
> 没有配置任何 API Key 也能用：把整理好的结构化 JSON 传给 `--from`，即可跳过 AI 直接渲染。

---

## 🚀 快速上手 Quick Start

### 1. 安装

```bash
npm install -g agent-draw
agent-draw doctor        # 环境自检：Node 版本 / AI 凭据 / PNG 光栅化 / 系统字体
```

### 2. 配置 AI 凭据

默认走 OpenAI 兼容端点（代理优先，标准变量名兜底）：

```bash
export MY_OPENAI_PROXY_URL=https://api.minimaxi.com/v1   # 端点
export MY_OPENAI_API_KEY=...                              # 密钥
export MY_OPENAI_MODEL_NAME=MiniMax-M3                    # 模型
```

### 3. 渲染第一张图

```bash
agent-draw render "用户增长的四阶段：获客、激活、留存、变现" -o growth.png
```

`-o` 的扩展名决定格式：`.png` 出位图，`.svg` 出矢量图。

### 4. 接入 Claude Code

**MCP Server：**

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

暴露四个工具：`render_diagram`（渲染）、`extract_diagram`（取回内嵌数据）、`list_diagram_types`（类型清单与布局词表）、`list_themes`（主题清单）。

**或安装为 Skill：**

```bash
mkdir -p ~/.claude/skills/agent-drawing
cp skills/agent-drawing/SKILL.md ~/.claude/skills/agent-drawing/
```

之后在 Claude Code 里说「把这几步画成流程图」「帮我画个示意图」即可触发。

Skill 是一份**决策与恢复手册**：怎么选型、怎么调排版、图不对怎么取回数据重画、出错怎么诊断。类型目录不在手册里 —— 内层 AI 与 `agent-draw types` 都带全量 400 种，手册只教怎么查、怎么纠。

<details>
<summary><b>📦 作为 Node 库使用</b></summary>

```ts
import { drawFromText, drawToFile } from 'agent-draw';

const result = await drawFromText('用户增长的四阶段');
await drawToFile(result, 'growth.png');
```

</details>

> [!TIP]
> 已经整理好结构化数据时，跳过 AI 直接渲染 —— 输出完全确定、零 API 成本：
>
> ```bash
> agent-draw render --from ./data.json -o out.png --json
> ```

---

## ⚙️ 配置说明 Configuration

### AI 凭据

| 环境变量 | 说明 |
| --- | --- |
| `MY_OPENAI_PROXY_URL` / `MY_OPENAI_API_KEY` / `MY_OPENAI_MODEL_NAME` | **默认 provider**：OpenAI 兼容端点（OpenAI / GLM / DeepSeek / Qwen / Kimi / MiniMax…） |
| `OPENAI_API_KEY` / `OPENAI_BASE_URL` | 标准变量名兜底，裸主机端点自动补 `/v1` |
| `MY_ANTHROPIC_API_KEY` / `MY_ANTHROPIC_PROXY_URL` | Anthropic Claude（同样支持 `MY_*` 约定） |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_BASE_URL` | Anthropic 标准变量名兜底 |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Google Gemini |
| `AGENT_DRAW_PROVIDER` / `AGENT_DRAW_MODEL` | 显式指定默认 provider 与模型 |

优先级：命令行 `--provider` / `--model` > `AGENT_DRAW_*` > 首个凭据就绪的 provider（默认顺序：OpenAI 兼容 → Anthropic → Google）。

> [!WARNING]
> 密钥只通过环境变量注入。不要把 Key 写进仓库、配置文件或让任何代填工具写入明文。

<details>
<summary><b>🎛️ 渲染参数</b></summary>

| 参数 | 说明 |
| --- | --- |
| `-o, --output <path>` | 输出路径；缺省时把 SVG 打到 stdout |
| `--from <file>` | 从 JSON 读结构化数据，跳过 AI |
| `-t, --type <type>` | 强制图表类型 |
| `--theme <id>` | `clean`（默认）/ `napkin`（手绘）/ `marker`（马克笔）/ `editorial`（衬线） |
| `--palette <0-4>` | 配色方案索引 |
| `--width / --height <px>` | 画布尺寸，默认 1280×720 |
| `--png-width <px>` | PNG 输出宽度，按比例缩放 |
| `--transparent` | 透明底：PNG 与 SVG 都不画背景 |
| `--border <px>` | 内容区额外留白（画布尺寸不变） |
| `--embed-fonts` | SVG 内嵌拉丁字体：换台机器打开不掉字 |
| `--embed-data` | PNG 内嵌结构化数据：图片同时是源文件 |
| `--font-family <stack>` / `--font-cjk-family <stack>` | 覆盖拉丁 / 中文字体栈 |
| `--font-dir <dir>` | 额外字体目录（手写体、特殊字形），可重复 |
| `--text-behavior <mode>` | `truncate`（默认）/ `shrink` / `wrap` |
| `--seed <n>` | 手绘抖动的随机种子，同种子同结果 |
| `--no-title` | 不画标题 |
| `--json` | 机器可读输出 `{ ok, type, title, files[] }` |

</details>

<details>
<summary><b>🗂️ 图即源文件（内嵌数据）</b></summary>

`--embed-data` 把结构化图表数据写进 PNG，得到一张「同时是源文件」的图。取回后直接重渲染，输出与原始逐字节相同：

```bash
agent-draw render --from data.json -o chart.png --embed-data
agent-draw extract chart.png -o recovered.json
agent-draw render --from recovered.json -o chart2.png   # 与 chart.png 像素一致
```

</details>

<details>
<summary><b>🧠 布局意图（排版微调）</b></summary>

排版默认由内容规模决定。用户明确提出排版要求时，用语义档位重渲染：

| 参数 | 取值 | 何时用 |
| --- | --- | --- |
| `--density` | `compact` / `balanced` / `spacious` | 条目多、画面挤；或想让内容松快些 |
| `--direction` | `horizontal` / `vertical` | 想让主干横向铺开或纵向推进 |
| `--emphasis` | 条目 id，逗号分隔 | 点名要突出的条目 |
| `--node-size` | `id=width[,height]` | 个别节点需要明显更大或更小 |

```bash
agent-draw render --from data.json -o out.png --density compact --emphasis b
```

</details>

---

## 🧩 架构总览 Architecture

```
自然语言 ──► AI 结构化抽取 ──► 布局解析 ──► SVG 渲染 ──► PNG 光栅化
                core/ai/        core/layout/   core/charts/    core/export/
                (多 provider)    (语义 → 几何)   (200 类型)      (resvg)
```

```
src/
├── core/
│   ├── ai/           provider 抽象、提示词、结构化 schema
│   ├── charts/       图表类型各占一个文件，清单由 registry 自动派生
│   ├── layout/       布局词表与意图解析（Graphviz / d3-hierarchy / 比例解算）
│   ├── primitives/   最小设计粒度：节点、连线、点、带、标题
│   ├── design/       设计度量：间距、字号、圆角、内容区
│   ├── text/         真实字体度量、折行、SVG 文本
│   ├── theme/        主题、配色、字体栈
│   └── export/       SVG 落盘、PNG 光栅化
├── cli/              commander 命令集
├── mcp/              MCP Server（stdio）
└── index.ts          库入口
```

> [!NOTE]
> 新增一种图表类型 = 一个新文件。类型清单、AI 提示词、CLI / MCP 枚举全部由它自动派生，不用改任何其他文件。
>
> 400 种类型按 40 个家族组织，同家族共享一份族内件（`matrix-kit` / `card-kit` / `polar-kit` / `flow-kit` / `text-kit` / `dist-kit` / `network-kit` / `axis-kit` / `ring-kit` / `board-kit`），因此新增一个类型的代码量只在这个家族的几何语义之内。

---

## 🧪 开发与调试 Development

```bash
git clone https://github.com/SoftMeng/agent-drawing.git
cd agent-drawing && npm install

npm run dev -- render "一段描述" -o out.png   # 本地跑 CLI
npm run typecheck                             # tsc --noEmit（严格模式）
npm test                                      # vitest 单测
npm run build                                 # 编译到 dist/
npm run preview:charts                        # 渲染全部类型到 /tmp 供看图
npx tsx scripts/preview-types.ts Bar Sankey  # 只渲染指定类型（省 CPU）
npx tsx scripts/preview-types.ts --density compact Bar  # 同一批类型按密度档位出图
npm run baseline -- --check                   # 像素基线比对，重构后确认渲染未漂移
npx tsx scripts/baseline-patch.ts Bar Sankey # 只刷新指定类型的基线指纹（视觉改动后秒级收口）
npm run test:e2e -- --round "第N轮测试"        # 黑盒 E2E（259 场景），产物归档
```

提交前门禁：`npm run typecheck && npm test && npm run build`。

工程约束与贡献规范见 [AGENTS.md](AGENTS.md)；图表类型路线图见 [docs/规格/图表类型路线图.md](docs/规格/图表类型路线图.md)。

<details>
<summary><b>🔬 字体度量与渲染为何总是对得上</b></summary>

字宽度量来自随包字体的真实字形表（开发期由 `scripts/generate-font-metrics.ts` 解析生成，随代码提交），运行期零字体解析依赖 —— 度量与 resvg 实际渲染同源，不存在估算漂移。

- 拉丁字体随包分发（Inter / Caveat / Permanent Marker / Source Serif 4，均为 OFL 或 Apache-2.0）
- 中文走系统字体（全角 1em，度量天然精确）
- 换字体后重跑 `npx tsx scripts/generate-font-metrics.ts`，测试会校验生成表与源字体一致

</details>

---

## 📌 常见问题 FAQ

<details>
<summary>报错分「数据不可用」与「排版失败」，怎么区分</summary>

报错带分类前缀：`[数据不可用]` 是数据本身或取数据的准备有问题（凭据、provider、JSON 格式、空数据）；`[排版失败]` 是几何算不出来（关系成环、布局引擎不可用）。前者改描述或补配置，后者改数据里的关系。`--json` 输出里还有 `kind` 字段与 `repairs` 段 —— 后者记录数据被自动修过的地方（补 id、裁文本、丢悬空边）。

</details>

<details>
<summary>提示「未找到可用的 AI provider」</summary>

没有配置任何 API Key。设置上表任一凭据后重试；或改用 `--from ./data.json` 跳过 AI。

</details>

<details>
<summary>PNG 导出报错，提示缺少 @resvg/resvg-js</summary>

它是可选原生依赖，网络受限时可能装不上。重装依赖，或直接输出矢量图：`-o out.svg`。

</details>

<details>
<summary>中文显示为方块</summary>

系统缺中文字体。加 `--font-dir /path/to/fonts` 指向中文字体目录，或改用 `clean` 主题。

</details>

<details>
<summary>图片文字被截断</summary>

标签过长导致。缩短描述，或用 `--text-behavior shrink`（缩字号）/ `wrap`（折行）。

</details>

<details>
<summary>想要手写、马克笔效果</summary>

`--theme napkin`（手绘）或 `--theme marker`（马克笔）。中文手写字体本机通常没有，需 `--font-dir` 指向中文手写字体目录。

</details>

<details>
<summary>能画写实插画、照片吗</summary>

不能。`agent-draw` 是结构化图表工具，不做生成式图像；插画、照片、Logo 请使用图像生成模型。

</details>

---

## 🤝 参与贡献 Contributing

欢迎 Issue 与 PR。

1. Fork 仓库，从 `main` 拉出分支
2. 新图表类型：在 `src/core/charts/` 新增一个自描述文件，registry 自动派生其余一切
3. 跑过门禁：`npm run typecheck && npm test && npm run build`，并 `npm run preview:charts` 看图确认
4. 提交 PR，说明改动与截图

---

## 📄 许可证 License

[MIT](LICENSE) © SoftMeng
