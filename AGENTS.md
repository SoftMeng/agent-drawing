## Project Introduction

`agent-draw` 把自然语言转成结构化图表数据，渲染为 PNG / SVG。

无页面 UI。Node 20+ / TypeScript 5.9 严格模式 / ESM，无 UI 框架。一份核心库同时对外提供三种形态：

- **CLI** —— `npm i -g agent-draw`，可 `npx` 直接跑
- **MCP Server** —— stdio 协议，暴露 `render_diagram` / `extract_diagram` / `list_diagram_types` / `list_themes`
- **Claude Code Skill** —— `skills/agent-drawing/SKILL.md`

真实用户装上其中任一种，就能在 Claude Code 里按自然语言要求拿到一张结构清晰的图表。

蓝本是 `/Users/xiangyuanmeng/Documents/Qoder/trapa-ai`（React 可视化编辑器）的「输出各类图片」能力，脱离浏览器重做。

### Critical Rules

- 【铁律1】文字渲染只能用原生 `<text>` / `<tspan>` + 自建度量（`src/core/text/`）。**禁止 foreignObject** —— resvg 不支持，PNG 会丢失全部文字。
- 【铁律2】禁止 `Math.random()`。一切随机性走 `src/core/util/rng.ts` 的 seeded PRNG，保证同输入同输出。
- 【铁律3】失败必须可见。禁止静默吞错、禁止产出空白图、禁止臆造数据。AI 结构化输出校验失败先走 JSON 修复回合，仍失败则抛 `AppError` 并给出可执行 hint。
- 【铁律4】单一职责、模块化。每个职责一个独立文件；文件超过 300 行即视为需要拆分职责的信号。禁止职责混杂、逻辑重复、跨层穿透、命名混乱。
- 【铁律5】依赖单向：`cli/` `mcp/` → `core/` → 基础设施。`core/` 不得反向依赖入口层。三种入口共用同一套渲染与抽取逻辑，禁止各自实现一份。
- 【铁律6】**图表类型 = 一个文件**。`charts/<type>.ts` 自描述（`type`/`name`/`use`/`fields`/`dataShape`/`render`），registry 从中派生类型清单、目录、AI 提示词、MCP/CLI 枚举；normalize 按 `dataShape` 派发兜底。除该文件外不允许为支持新类型改任何其他文件。
- 【铁律7】**框、线、点、带、文字是最小设计粒度**。图表类型只是原语的组合：`charts/` 内禁止手写 `el('circle'|'rect'|'path')` 等底层 SVG 元素，一律用 `core/primitives/`。原语准入门槛是形状语义跨图表复用，不为单一消费者造原语。
- 【铁律8】**AI 驱动布局：Agent 决定排版，代码保证成立**。布局意图走 `LayoutSpec` 语义词表（density / direction / emphasis / nodeSizes），布局解析器把它翻译成合法几何（夹取、不重叠、画布内）。禁止把布局尺寸写死为不可配置的模版；禁止让 AI 直接输出像素坐标。
- 【铁律9】优先用成熟生态，不造轮子。图布局用 Graphviz（`@hpcc-js/wasm-graphviz`）、树布局用 d3-hierarchy、光栅化用 resvg、结构化输出用 AI SDK；字宽度量用真实字体表（开发期由 `scripts/generate-font-metrics.ts` 解析随包字体生成，运行期零依赖），禁止用经验宽度表排版。
- 【铁律14】布局外包：引擎只产出几何（节点盒、边折线、分组矩形、扇形），绘制仍归 primitives。不自研排序 / 布线 / 碰撞消解算法。矩阵类布局（分区 × 分组 × 条目）用比例量一次解出卡片尺寸，与画布联立求解，不用事后缩放。
- 【铁律15】图表有两套视觉语言，不混用：流程图用浅色底 + 同色系描边 + 中性深字（色相由 palette 给出，深浅由 `core/theme/family.ts` 派生）；架构图用信息图语言（中性极浅底 + 近乎不可见的描边 + 深灰文字 + 浅灰连线），彩色只留给图标与分区标题。容器浅底、数据标记饱和，两套语言写在 `core/theme/diagram.ts` 与 `core/theme/family.ts`，不在图表里散落颜色常量。
- 【铁律16】交付物是程序与预期，不是测试用例。发现问题先改程序、同步预期规格（`docs/规格/`），不许改测试去迁就现状。验收看图，不看测试计数。
- 【铁律18】**视觉纪律：色值只能来自 token**。`src/core/charts/` 里不得出现裸色值字面量 —— 颜色只能引用 `core/theme/diagram.ts` 的 token，或经 `ctx.color` / `familyOf` / `tint` 派生。可读文字只有一个入口 `ctx.ink(fill)`。门禁：`tests/charts/visual-discipline.test.ts`。条款见 `docs/规格/视觉预期.md`。
- 【铁律17】**修复与排版分离**。数据准备分两层：`core/repair.ts` 只做字段级修复（补 id、裁文本），`core/derive.ts` 只做结构兜底（字段缺失时从 items 派生）与结构自洽。修复不改合法数据的语义、不删条目；改动必须计数可观测（`repairs`）。错误必须分「数据不可用」与「排版失败」（`AppError.kind`）。可判定条款见 `docs/规格/数据契约.md`。
- 【铁律10】渐进式开发。每次任务只聚焦一个职责，完成即交付，不做大水漫灌式铺开。
- 【铁律11】简洁编码。用语言特性，不写防御性冗余；注释只写结论，不写推理过程与原因。重复的逻辑必须收敛到一处。
- 【铁律12】图表产出即本产品的 UI/UX：现代时尚美学、顺滑克制、零认知负担。留白、对齐、配色、层级关系优先于信息密度。
- 【铁律13】不臆测。数据契约、API 形态、依赖行为不确定时，先读代码或查证，不硬编。

### Architecture / Boundaries

分层与依赖方向详见 @/docs/constraint/architecture.md。渲染层铁律详见 @/docs/constraint/rendering.md。

- 入口层 `cli/` `mcp/`：只做参数解析、编排、输出格式化
- 编排层 `core/draw.ts`：端到端流程（抽取 → 合并布局意图 → 渲染 → 落盘）
- 布局层 `core/layout/`：布局词表（`vocabulary.ts`）与意图解析（`resolve.ts` `distribute.ts` `graph.ts` `ring.ts`）
- 组合层 `core/charts/`：图表类型 = 布局解析 + 原语组合，自描述元数据；共享件 axis-kit / plot-kit / ring-kit / tree-kit / board-kit / legend-kit / card-fit
- 原语层 `core/primitives/`：框 / 线 / 点 / 带 / 标题 / 文档，最小设计粒度
- 支撑层 `core/design/`（设计度量）`core/text/`（文字原子）`core/shape/`（纯几何路径）`core/theme/`（主题）`core/ai/` `core/export/` `core/util/`

布局归属：**Agent 决定排版，代码保证成立**。AI 经 `LayoutSpec` 词表（density / direction / emphasis / nodeSizes）输出布局意图；`core/layout/` 的解析器把意图翻译成合法几何。AI 提供语义判断，像素翻译保持确定性。

视觉归属：**几何按目标画布算，不用事后缩放**。`core/design/tokens.ts` 是度量事实源（间距/字号/圆角/线宽/内容区）；每张图用内容区尺寸直接推导几何，禁止先排小再整体 scale —— 那会让字号、描边、手绘抖动一起失真。

### Chain of Thought

按任务类型选用，非当前类型勿全套执行。详见 @/docs/constraint/cots.md。

- 新增图表类型：确认数据契约 → 复用现有节点/箭头/文本原语 → 建 `charts/<type>.ts` → registry 自动派生 → fixture 与单测 → `preview:charts` 视觉核对 → 门禁
- 改渲染效果：改 `shape/` `text/` 原语 → 评估影响面 → 单测 → 视觉核对
- 改排版：先想清楚是「语义档位」（布局词表）还是「几何实现」（图表文件）；语义档位改动要同步词表、提示词与 CLI/MCP 暴露
- 改字体或度量：改随包字体 → 重跑度量表生成 → 刷新像素基线 → 看图；度量必须来自真实字体（见 `docs/规格/排版预期.md`）
- 接新 provider：实现 `ProviderSpec` → registry 注册 → 复用 `ai/extract.ts` → `providers` 命令自检
- 修 Bug：先看 E2E 产物定位 → 复现 → 最小根因 → 修 → 回归 → 门禁
- 改架构图这类复杂类型：先读 `docs/规格/架构图预期.md`，改程序与预期同步走，验收看图
- 新增图表类型前先查 `docs/规格/图表类型路线图.md`：按家族推进，同家族共享引擎与原语，一次迭代交付一个家族
- 动排版前先读 `docs/规格/排版预期.md`：文字度量、折行截断、留白的可判定行为在那里
- 动数据准备（normalize / repair / derive）前先读 `docs/规格/数据契约.md`：修复与结构兜底的边界在那里

### Commands

```bash
npm install                # 安装依赖
npm run build              # 编译到 dist/
npm run typecheck          # tsc --noEmit（含 tests/ 与 scripts/）
npm test                   # vitest 单测
npm run baseline -- --check  # 像素基线比对（重构后确认渲染未漂移）
npx tsx scripts/baseline-patch.ts <Type...>  # 按类型增量刷新基线（视觉改动波次收尾用，秒级；整轮 992 项约 11 分钟）
npm run test:e2e -- --round "第10轮测试" --compare "第9轮测试"   # 黑盒 E2E，产物落 docs/e2e测试产物/；--round 必须显式给，轮次目录已存在且非空时脚本拒绝覆盖，需换轮次名或先删旧目录
npm run test:e2e -- --round "冒烟" --only export-embed-data,export-border   # 只跑指定场景（迭代单个场景用，秒级）
npm run dev -- render --from tests/fixtures/process.json -o out.png   # 本地跑 CLI
npm run preview:charts     # 渲染全部类型到 /tmp 供视觉核对
npm run pack:check         # 检查 npm 打包内容
npx tsx scripts/generate-font-metrics.ts   # 换随包字体后重生成字宽度量表
npx tsx scripts/generate-font-subset.ts    # 换随包字体后重生成内嵌子集（assets/fonts/subset）
```

提交前门禁：`npm run typecheck && npm test && npm run build`。

### Code Style & Conventions

- ESM + NodeNext：相对 import 必须带 `.js` 后缀
- `verbatimModuleSyntax`：类型导入一律 `import type`
- `render` 层必须是纯函数：无 IO、无 `Date.now()`、无随机；副作用只在 `export/` 与 `cli/` `mcp/`
- 命名：文件 kebab-case，类型与组件 PascalCase，常量 UPPER_SNAKE_CASE
- 注释用中文，只写结论
- 导出的公共 API 走 `src/index.ts` 显式 re-export，不做 `export *`

### Gotchas

- resvg 不支持 foreignObject（见铁律1）
- 字宽度量必须来自真实字体：`ctx.metrics.width(text, size)`；经验表只作未知字体的兜底。改了随包字体要重跑 `npx tsx scripts/generate-font-metrics.ts`（生成物 `src/core/theme/font-metrics.ts` 随代码提交，测试会校验它与源字体一致）
- Graphviz WASM 需 `await Graphviz.load()`，之后 `layout()` 是同步的；单位是点（1 点 = 1px），y 轴向上需翻转
- 图标来自 lucide，但只在开发期跑 `npx tsx scripts/generate-icons.ts` 生成 `src/core/theme/icons.ts`；运行期不依赖 lucide、不读文件（渲染层保持纯函数）
- d3-hierarchy 的 `stratify` 是流式 API：`stratify().id(...).parentId(...)(data)`；`partition` 必须先 `.sum()` 否则角度为 NaN
- resvg 的 `defaultFontFamily` 必须是真实字体名，填 `'sans-serif'` 会导致回退失效
- AI 默认 provider 是 OpenAI 兼容端点：读 `MY_OPENAI_PROXY_URL` / `MY_OPENAI_API_KEY` / `MY_OPENAI_MODEL_NAME`（缺一分别回落 `OPENAI_BASE_URL` / `OPENAI_API_KEY` / `gpt-4o-mini`）；`AGENT_DRAW_PROVIDER` 与 `AGENT_DRAW_MODEL` 仍可覆盖。E2E 的 AI 场景显式钉住 anthropic，不受默认顺序影响
- AI SDK v7 用 `generateText` + `Output.object({ schema })`；`generateObject` 已弃用
- `@resvg/resvg-js` 是 optionalDependency：PNG 不可用时降级为 SVG 并明确报错，不崩溃
- 环形图箭头终点不能按半径估算，要用节点包围盒二分求交点
- 拉丁文字由随包字体渲染（`assets/fonts/`，见其 `SOURCES.md`），度量与渲染同源；中文走系统字体（全角 1em，度量天然精确）。**随包字体必须进 npm 包**（`package.json` 的 `files` 含 `assets/fonts`），否则安装后度量与渲染不同源
- 随包字体分两套：`src/` 完整字体供 resvg 光栅化（带 hinting），`subset/` 子集只供 SVG 内嵌。子集丢了 hinting，轮廓与前进宽度不变但光栅化结果会漂移 —— 换字体用途时先想清楚哪套该上
- 本机无中文手写字体，`napkin` 主题的中文会回退到无衬线体；需要手写效果时用 `--font-dir` 指向中文手写字体目录
- 泳道 / 看板的车道有**标题带**（accent 底 + 白字，带子贴标题那一侧：横向泳道在左、看板列在上）；手绘主题不带带子，只留浮层标题。带子高度用布局引擎预留的 headerHeight，不挤占卡片区
- 中性深字全系统一份：`core/theme/ink.ts` 的 `INK`（`#3f3f46`）—— 流程族 `familyOf().ink` 与信息图族 `DIAGRAM.cardInk` 同值。两种近似的深灰并置会露出色相差（slate 偏蓝 vs zinc 纯灰）
- `ctx.ink(fill)` 是「文字放在这个底上该用什么色」的唯一入口（`readableText(fill, DIAGRAM.cardInk, DIAGRAM.markInk)`）；`readableText` 的 light 参数必填，util 层不留颜色默认值

### Directory structure

```
src/
├── core/
│   ├── draw.ts render.ts normalize.ts repair.ts derive.ts types.ts errors.ts render-options.ts
│   ├── ai/        provider 抽象、提示词、结构化 schema
│   ├── charts/    图表类型每种一个文件 + registry（清单自动派生）
│   ├── layout/    布局词表 vocabulary + 意图解析 resolve + 行分配 distribute + 图布局 graph + 环形排版 ring
│   ├── primitives/ 最小设计粒度：node / connector / mark / band / title / document
│   ├── design/    设计度量：间距 / 字号 / 圆角 / 线宽 / 内容区
│   ├── text/      字宽度量、折行截断、SVG 文本
│   ├── shape/     手绘与规范形状路径
│   ├── theme/     主题、配色、字体栈
│   ├── export/    SVG 落盘、PNG 光栅化
│   └── util/      seeded PRNG、几何、数组工具
├── cli/           commander 命令集（render/extract/types/layout/themes/providers/doctor/mcp）
├── mcp/           MCP Server
└── index.ts       库入口

skills/agent-drawing/SKILL.md   Claude Code Skill
scripts/e2e.ts                  黑盒 E2E 运行器
scripts/baseline.ts             像素基线比对
scripts/baseline-fingerprint.ts  指纹算法单一来源（整轮与增量共用）
scripts/baseline-patch.ts       按类型增量刷新基线指纹
scripts/preview-types.ts        按类型渲染到 /tmp 供视觉核对
scripts/generate-font-metrics.ts  字宽度量表生成
scripts/generate-font-subset.ts   内嵌字体的子集生成
assets/fonts/                随包字体：src/ 源文件 + subset/ 内嵌子集
tests/                          vitest 单测
docs/constraint/                本约束体系
docs/规格/                      交付预期规格（程序必须满足的行为）：排版 / 视觉 / 架构图 / 数据契约 / 类型路线图
docs/drawio/                   draw.io 源码研读笔记（视觉系统 / 布局连线 / 导出管线 / 组合论）+ 模板库测量脚本
docs/assets/                    README 用图（封面与画廊，真实渲染产出）
docs/e2e测试产物/                E2E 轮次归档
```
