### Architecture

#### 目标
把自然语言变成结构清晰的图表。三种入口（CLI / MCP / Skill）共用一份核心库，产出必须一致。

#### 分层
```
入口层    cli/  mcp/
   ↓
编排层    core/draw.ts
   ↓
组合层    core/charts/
   ↓
布局层    core/layout/        core/layout/engines/
   ↓
原语层    core/primitives/  core/text/  core/shape/  core/theme/  core/design/
   ↓
基础层    core/ai/  core/export/  core/util/
```

#### 边界
- 依赖单向，禁止反向与跨层穿透
- `core/` 不依赖 `cli/` `mcp/`；入口层不实现渲染与抽取逻辑
- 第三方依赖只出现在 `core/ai/`（AI SDK）、`core/export/`（resvg）、`core/layout/engines/`（Graphviz WASM、d3-hierarchy）
- `core/charts/` 只依赖 `core/primitives/` `core/layout/` `core/design/` `core/text/` `core/theme/` `core/util/`
- `core/primitives/` 是唯一允许直接写 SVG 元素的地方；图表类型不得手写 `el('circle'|'rect'|'path')`
- `core/design/` 只放度量（间距/字号/圆角/线宽/内容区）；颜色与字体在 `core/theme/`
- 渲染链路（`core/render.ts` 及以下）必须是纯函数：无 IO、无 `Date.now()`、无随机
- 公共 API 走 `src/index.ts` 显式 re-export

#### 布局引擎层
- `core/layout/engines/` 是布局的唯一实现处。引擎只产出几何，绘制仍归 primitives
- 统一契约（`engines/types.ts`）：节点盒、边折线、分组矩形、标签锚点、扇形几何
- 引擎清单：Graphviz（图布局，含分组与正交布线）、矩阵引擎（分区 × 分组 × 条目）、d3-hierarchy（树 / 矩形树图 / 旭日）
- AI 不直接产出引擎参数：DOT 由 `engines/dot.ts` 从语义契约翻译生成
- 引擎必须确定性：同输入同几何。手绘抖动只作用在原语层
- 引擎不可用时显式报错（`LAYOUT_ENGINE_UNAVAILABLE`），不静默降级

#### 几何策略
- **不用事后缩放**：图表直接用内容区尺寸推导几何。整体 scale 会同时放大字号、描边与手绘抖动，导致失真
- 字号恒定，画布变大则结构变松，不变糊
- 内容区由 `core/design/tokens.ts` 的 `contentArea()` 统一给出，图表不得自算边距
- 图表必须撑满内容区：至少在一个主轴上占据内容区的 60%（`tests/charts/layout-fit.test.ts` 断言）

#### 布局意图
- `core/layout/vocabulary.ts` 是布局词表的唯一事实源：提示词、CLI 校验、MCP schema 全部由它派生
- 优先级：调用方参数（CLI / MCP）> 数据自带的 `layout` > 默认值；默认值即历史常量，保证不传意图时输出不变
- AI 只输出语义档位，像素翻译由图表文件内的确定性代码完成

#### 三入口一致性
- CLI 与 MCP 调用同一批 `core/draw.ts` 函数
- Skill 只描述如何调用 CLI / MCP，不实现任何渲染逻辑
- 同一输入经三种入口必须产出字节一致的 SVG

#### 扩展点
- 新图表类型：只需 `core/charts/<type>.ts` 一个文件；类型清单、目录、AI 提示词、MCP/CLI 枚举由 registry 自动派生
- 新布局档位：`core/layout/vocabulary.ts` 加值 → 提示词 / CLI / MCP 自动跟随
- 新 provider：实现 `core/ai/provider.ts` 的 `ProviderSpec` + `core/ai/registry.ts` 注册
- 新主题 / 配色：`core/theme/` 内追加常量

#### 禁止
- 入口层各写一套渲染逻辑
- `core/` 反向 import 入口层
- 为一个场景在多处复制同一段布局或文本逻辑
- 绕过 `core/normalize.ts` 直接把脏数据喂给渲染层
- 为支持新图表类型去改 registry、schema 或入口层枚举
