### Rendering

SVG 直出 + resvg 光栅化，无浏览器、无 DOM、无 headless 浏览器。

#### 文字
- 只用原生 `<text>` / `<tspan>`。**禁止 foreignObject** —— resvg 不支持，PNG 会丢失全部文字
- 每行一个 `<text>`，行内按脚本切 `<tspan>`，拉丁与 CJK 各用各的字体栈
- 不用 `dominant-baseline`，基线一律自行计算
- 宽度由 `core/text/metrics.ts` 的脚本感知经验表估算；折行与截断由 `core/text/layout.ts` 负责
- 不引入字体解析库（opentype / fontkit）：为一次度量问题背一个依赖不划算
- **字号随容器走，不随画布走**：容器变窄先降字号，降到可读下限（`FONT.*Min`）再截断加省略号
- 退让顺序：图标不弃（保持一致），文字先折行、再降字号、最后截断

#### 字体
- 字体按「拉丁 / CJK」分列成栈（`core/theme/fonts.ts`）
- 不打包字体文件。走系统字体 + `--font-dir` 指定额外目录
- resvg 的 `defaultFontFamily` 必须填真实字体名；填通用族名会让回退失效
- 通用族（`sans-serif` / `serif` / `cursive`）需在 resvg 选项里映射到具体字体

#### 随机与可复现
- 一切随机走 `core/util/rng.ts` 的 seeded PRNG，由 `--seed` 控制
- 同一输入 + 同一 seed → 字节级一致的输出
- 禁止 `Math.random()`、`Date.now()` 进入渲染链路

#### 形状
- 手绘风格与规范风格各一套路径（`core/shape/paths.ts`），由 `theme.isHandDrawn` 选择
- 形状抖动幅度小、频率低：读起来是手绘，不是故障
- **路径写法统一**：只用绝对命令、小数点前带 0。输出只有一种写法，外部工具与自检脚本才好解析（图标数据在生成期用 svgpath 规范化）

#### 布局
- **AI 驱动**：Agent 用语义档位表达排版决策（`core/layout/vocabulary.ts` 的 density / direction / emphasis / nodeSizes），像素翻译由各图表的确定性代码完成。禁止让 AI 输出像素坐标
- 优先级：调用方参数 > 数据自带的 `layout` > 默认值。默认值即历史常量，不传意图时输出与旧版逐字节一致
- 档位必须落到合法几何：夹取上下限、不重叠、不越出画布
- **不做事后缩放**：图表用内容区尺寸直接推导几何。整体 scale 会同时放大字号、描边与手绘抖动
- 尺寸档位是相对权重：按权重分配可用宽度，个头大则同侪等比收窄
- 布局外包到 `core/layout/engines/`：通用图用 Graphviz，树类用 d3-hierarchy，矩阵类用矩阵引擎
- 引擎只出几何；撑满画布由引擎按目标区域求解（间距可调、节点尺寸可缩），不做整体 scale
- 箭头终点不得按半径估算。用节点包围盒求交点（`core/util/geometry.ts` 的 `ringExitOffset`）
- 强调（emphasis）的表达由各图表自行决定：节点类用焦点框，条形图用压低其余条目，对比表用高亮行

#### 图标
- 图标数据来自 lucide，但只在开发期生成到 `src/core/theme/icons.ts`（`scripts/generate-icons.ts`）；运行期不引入图标库、不读文件
- 图标是 24×24 视窗的 SVG 片段，渲染时按 `scale = size / 24` 缩放，描边 2px、圆头圆角
- 未知图标名降级为「无图标」，不报错、不画空框

#### 视觉准则
本项目的产出即 UI/UX：
- 留白、对齐、层级关系优先于信息密度
- 配色克制，用主题语义（`core/theme/palettes.ts`），不堆高饱和
- 标题与内容的视觉权重分明，正文不与标题抢注意力
- 文字不溢出、不叠压；空间不足时按「舍图标 → 降字号 → 截断」退让
- **撑满内容区**：图表至少在一个主轴上占据内容区的 60%，不得缩在画布一角
- **两套视觉语言不混用**：流程图 = 主题色填充 / 描边 / 文字；架构图 = 中性极浅底 + 近乎不可见的描边 + 深灰文字 + 浅灰连线，彩色只留给图标与分区标题（`core/theme/diagram.ts`）
- **走线全正交**：跨行连线一律「横向引出 → 竖向走廊 → 横向入卡」，拐角带圆角；标题带与卡片都是走线障碍

#### 光栅化
- `@resvg/resvg-js` 是 optionalDependency，动态载入
- PNG 不可用时明确报错并建议改用 SVG，不崩溃、不静默
- SVG 输出路径不得依赖 resvg
