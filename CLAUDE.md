@AGENTS.md

# Claude Code 专属补充

## 动手之前

- 先读 `AGENTS.md`，再读本次任务命中的 `docs/constraint/*.md`（渐进式披露，不要一次全读）
- 项目已有完整实现，任何需求先确认是「新增能力」还是「修改现有行为」，不要凭想象重写

## 验证命令（按改动范围选）

```bash
npm run typecheck    # 任何 TypeScript 改动
npm test             # 涉及 core/ 逻辑
npm run build        # 提交前必须
npm run preview:charts   # 涉及渲染效果，改完必须看图
npm run test:e2e -- --round "第N轮"   # 涉及 CLI/MCP/AI 链路
```

改了渲染效果却没看图，等于没改。`preview:charts` 会把全部图表类型渲染到 `/tmp/agent-draw-<Type>.png`，用 Read 工具逐张确认。

## E2E 产物是排查入口

`docs/e2e测试产物/第N轮测试/` 里每轮都有：报告（README.md）、机器可读结果（报告.json）、图像产物（产物/）、原始命令日志（日志/）。

排查问题时先看对应轮次日志里的原始 stdout/stderr，比猜快。

## 本项目可用的 skill

- `/harness-coding` — 协调层，负责任务分解与调度
- `/harness-typescript-development` — 本项目唯一的语言开发 skill
- `/harness-code-review` — 改动后做质量检查
- `/harness-init` — 更新 `AGENTS.md` / `docs/constraint/`

## 特别注意

- 本项目的 skill（`skills/agent-drawing/SKILL.md`）是**被交付物**，不是本仓库的工作指引。修改它时按「给最终用户看的操作手册」标准写，不是按给 AI 看的内部指令写。
- `docs/e2e测试产物/` 是归档产物，不要手工编辑；重新跑一轮来更新。
