### Structure

#### 目录
```
src/
├── core/
│   ├── draw.ts            端到端编排：抽取 → 渲染 → 落盘
│   ├── render.ts          数据 → SVG（纯函数）
│   ├── normalize.ts       数据清洗与按数据形态兜底
│   ├── types.ts           领域类型
│   ├── errors.ts          AppError：code + message + hint
│   ├── render-options.ts  选项解析与类型推断
│   ├── ai/                provider 抽象、提示词、结构化 schema
│   ├── charts/            图表类型，每种一个文件 + registry（清单自动派生）
│   ├── layout/            vocabulary 词表 / resolve 意图解析 / distribute 行与宽度分配 / graph 图布局 / ring 环形排版
│   ├── primitives/        node / connector / mark / band / title / document / attrs
│   ├── design/            tokens：间距 / 字号 / 圆角 / 线宽 / 内容区
│   ├── text/              metrics 字宽度量 / layout 折行截断 / render SVG 文本
│   ├── shape/             手绘与规范形状路径
│   ├── theme/             themes / palettes / fonts
│   ├── export/            output：SVG 落盘与 PNG 光栅化
│   └── util/              rng / geometry / array
├── cli/                   main + options + report + commands/
├── mcp/                   server
└── index.ts               库入口

skills/agent-drawing/SKILL.md   Claude Code Skill（交付物）
scripts/e2e.ts                  E2E 运行器
scripts/e2e/                    types / runner / fixtures / report / montage / scenarios/
scripts/baseline.ts             像素基线比对
scripts/preview.ts              渲染预览
tests/                          vitest 单测
tests/fixtures/                 共享样例数据与像素基线
docs/constraint/                约束体系
docs/e2e测试产物/                E2E 轮次归档
```

#### 文件约定
- 一个文件一个职责；超 300 行视为需要拆分
- 文件名 kebab-case，与导出主符号对应（`charts/process.ts` → `processDefinition`）
- 同目录内不混放不同层级的代码
- `core/charts/` 新增类型只需一个文件：registry、目录、提示词、CLI/MCP 枚举全部自动派生
- 样例数据只有一份：`tests/fixtures/charts.ts`；预览、单测、E2E、像素基线共用

#### 命名
- 类型 PascalCase，函数 camelCase，常量 UPPER_SNAKE_CASE，文件 kebab-case
- 布尔量用 `is` / `has` 前缀
- 场景 id 用 kebab-case（`type-process`、`err-invalid-type`），跨轮对比依赖 id 稳定，勿随意改名
- 环境变量 `AGENT_DRAW_*` 前缀

#### 注释
- 中文，只写结论
- 不写「因为…所以…」「为了…」
- 不重复代码本身已表达的内容
