# draw.io 学习笔记

## 这份文档是什么

对 draw.io 的源码研读记录，目的是回答一个问题：**为什么 draw.io 画出来的图「好看」，而 agent-draw 的图只是「正确」**。

研读对象分两层：

- **桌面外壳** `drawio-desktop`（Electron 应用，版本 32.7.4）—— 本地已有，`src/main/`
- **绘图内核** `jgraph/drawio`（Web 应用）—— 本地是未初始化的 submodule，本笔记基于其固定 SHA `f411a11` 的源码

只写机制与出处，不复制源码。引用一律给出 `文件:行号`，行号对应上述 SHA。

## 怎么读

| 文档 | 回答什么 |
| --- | --- |
| [视觉系统.md](视觉系统.md) | 颜色、圆角、阴影、文字、形状是怎么定义的 —— 「好看」的主要来源 |
| [布局与连线.md](布局与连线.md) | 图怎么摆开、边怎么走、为什么每次结果都一样 |
| [导出管线.md](导出管线.md) | 图怎么变成 PNG / SVG，以及「图 + 可编辑数据」是怎么合体的 |
| [组合论.md](组合论.md) | 复杂且好看的图是怎么由简单的东西组合出来的（第二轮） |
| [可迁移结论.md](可迁移结论.md) | 对 agent-draw 的具体改动清单，以及明确不该学的部分 |

## 结论摘要

1. **样式是分层继承的，不是每张图各写一套。** `styles/default.xml` 定义具名样式（`defaultVertex` / `defaultEdge` / `text` / `label` / `swimlane` …），样式之间用 `extend="text"` 继承；单元格样式 → 具名样式 → `defaultVertex` → 主题 token，逐层回落（`js/grapheditor/Graph.js:13145`）。agent-draw 的 `core/theme/diagram.ts` 只有一层扁平 token，层级感靠每个图表自觉。
2. **每个颜色是一套三件套，不是一个色值。** `gradientColor`（渐变深端）+ `fillColor`（浅底）+ `strokeColor`（描边），11 组命名色都这么定义（`styles/default.xml`）。加上 `fancy` 样式带来的 `shadow=1` + `glass=1`，形状才有体积感。agent-draw 至今没有阴影与渐变填充。
3. **圆角是相对尺寸，不是固定像素。** `r = min(w × 0.15, h × 0.15)`（`mxRectangleShape.js:76`，系数 `RECTANGLE_ROUNDING_FACTOR = 0.15`）。agent-draw 用固定 `RADIUS.panel = 10`，小卡片圆角过大、大卡片圆角过小。
4. **形状是画在盒子里的程序，不是定尺图标。** 50 个形状文件各自实现 `paintVertexShape(c, x, y, w, h)`，几何随盒子比例变化，并声明 `customProperties`（可调参数带 min/max）。侧边栏里每个形状是「样式串 + 基准尺寸倍数」（`js/diagramly/sidebar/Sidebar-Basic.js`）。
5. **文字是一套有默认值的模型。** 内边距 `spacing = 2` + 四向增量、`wrap` 默认关、`overflow` 默认 `visible`、`labelPadding` 独立（`mxText.js:73-85`）。agent-draw 的内边距散落在各图表里，没有统一事实源。
6. **布局外包给 ELK，且只暴露四个间距旋钮。** `elk.spacing.nodeNode`（层内 30）、`elk.layered.spacing.nodeNodeBetweenLayers`（层间 100）、`elk.spacing.componentComponent`（层级间 60）、`elk.spacing.edgeEdge`（10）（`js/grapheditor/Graph.js:2250-2262`）。agent-draw 也有 `density` 词表，但密度是乘性系数，不是四个可独立调节的物理间距。
7. **确定性是显式声明的。** `elk.layered.considerModelOrder.strategy = 'NODES_AND_EDGES'`（`Graph.js:2325`）——模型顺序即绘制顺序，插入不会打乱分支。
8. **导出是可配置的旋钮集合，且图片里可以带着可编辑数据。** 桌面 CLI 提供 format / scale / border / crop / transparent / zoom / page-range / embed-svg-fonts 等（`src/main/args.js`）；PNG 里以 `tEXt`/`zTXt` 块内嵌 `mxGraphModel` XML，图片因此同时是可编辑源（`src/main/png-xml.js:40-71`）。

## 第二轮：组合

第一轮读的是**桌面外壳**（`drawio-desktop`）。第二轮把 submodule（`jgraph/drawio`，SHA `f411a11`）拉下来，读**绘图内核**，只问一个问题：复杂且好看的图是怎么组合出来的。

9. **复杂 = 少量原语 × 大量重复 × 显式层级。** 139 张内置模板的视觉词汇量中位 **11**、颜色数中位 **4**；`work_breakdown_structure.xml` 用 3 种几何变体排出 159 个单元，`network/internet.xml` 用 9 种排出 299 个单元、154 条边。数字由 `docs/drawio/measure-templates.mjs` 产出，可复跑。
10. **形状是画在盒子里的参数化程序**，自带类型化参数（`customProperties`）与自带连接锚点（`mxConnectionConstraint`）；图标是「底板 + 渐变 + 前景符号」的复合形状，可整体选取移动。
11. **组合的骨架是容器**：泳道把标题色（`fillColor`）与体色（`swimlaneFillColor`）分成两个键，标题带高度是 `startSize`；子元素坐标相对父容器；组是**看不见**的纯逻辑容器。
12. **好看不是靠约束强制出来的，是靠样本具体化的** —— 139 张模板都是人挑过的；其中 17 张一个色值都不写，全靠主题给外观。
