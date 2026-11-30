### Task Workflows

按任务类型选用；非当前类型勿全套执行。详情不足时先提问。

#### 通用
澄清目标 → 定位最小改动面 → 实现 → typecheck → test → build → 结束

#### 新增图表类型
确认数据契约（用 items 还是 tableData / graphData / archData）→ 判断布局归属：图布局用 Graphviz、树布局用 d3-hierarchy、矩阵布局用矩阵引擎，确需新引擎则在 `core/layout/engines/` 加适配器并复用统一几何契约 → 复用 `core/primitives/` 与 `core/text/` 原语 → 建 `core/charts/<type>.ts`（自描述元数据 + 渲染组合）→ registry 自动派生 → 加 fixture 与单测 → `preview:charts` 视觉核对 → 门禁
除该文件外不碰其他文件：类型清单、目录、提示词、CLI/MCP 枚举都是派生结果。确需新数据形态时才同步 schema 与 normalize。

#### 新增布局引擎
定义语义请求 → 在 `core/layout/engines/` 写适配器，只产出几何（节点盒 / 边折线 / 分组矩形 / 扇形）→ 单测几何不变量（不重叠、不越界、确定性）→ 图表侧只做上色与绘制 → 门禁
不自研排序、布线、碰撞消解；引擎必须确定性，同输入同几何。

#### 改渲染效果
定位原语（`core/primitives/` `core/text/` `core/shape/`）→ 评估影响面 → 改 → `npm run baseline -- --check` 确认未漂移 → 单测 → `preview:charts` 逐张看图 → 门禁
渲染改动没看图等于没改。

#### 改排版
先分清是语义档位还是几何实现：语义档位改 `core/layout/vocabulary.ts`（提示词、CLI、MCP 自动跟随），几何实现改对应 `core/charts/<type>.ts` → 加「意图改变几何」的单测 → 看图 → 门禁
布局档位必须落到合法几何：不越界、不重叠、画布内。

#### 接新 provider
实现 `core/ai/provider.ts` 的 `ProviderSpec` → `core/ai/registry.ts` 注册与凭据探测 → 复用 `ai/extract.ts`（不写第二套抽取逻辑）→ `providers` 命令自检 → E2E 补一条 AI 场景

#### 改 AI 抽取契约
改 `core/ai/schema.ts` → 同步 `core/types.ts` 与 `core/normalize.ts` 的兜底 → 更新 `SYSTEM_PROMPT` 的字段说明 → 跑一轮 E2E 看 `产物/AI抽取/*.抽取数据.json` → 门禁
schema 与 prompt 必须同步改，否则模型按旧约定输出。提示词里的类型表与布局词表是派生的，不要手写。

#### Bug
读 E2E 产物定位 → 复现 → 最小根因 → 修 → 回归（单测 + 相关 E2E 场景）→ 门禁
先定位再动手，不要凭症状猜根因。

#### CLI / MCP 改动
改参数或工具契约 → 同步 `skills/agent-drawing/SKILL.md` 的参数速查 → 同步 README → E2E 补或改场景 → 门禁

#### 规则
- 不扩大范围
- 不臆测需求、接口与数据契约
- 阻塞时询问，不硬编
- 不夹带无关重构
- 一次只推进一个职责
