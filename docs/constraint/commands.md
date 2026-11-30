### Commands

#### 日常
```bash
npm install                                  # 安装依赖
npm run build                                # tsc -p tsconfig.build.json → dist/
npm run typecheck                            # tsc --noEmit，覆盖 src/ tests/ scripts/
npm test                                     # vitest run
npm run test:watch                           # vitest
```

#### 本地运行
```bash
npm run dev -- render --from tests/fixtures/process.json -o out.png
npm run dev -- render "五步交付流程：澄清、设计、开发、测试、上线" -o out.png
npm run dev -- doctor
npm run dev -- types
npm run dev -- layout                              # 布局意图词表
npm run dev -- mcp                                 # stdio MCP Server
```

#### 布局意图
```bash
npm run dev -- render --from f.json -o out.png --density compact
npm run dev -- render --from f.json -o out.png --direction vertical
npm run dev -- render --from f.json -o out.png --emphasis b,c
npm run dev -- render --from f.json -o out.png --node-size a=wide,tall
```
- `--density` compact / balanced / spacious
- `--direction` horizontal / vertical
- `--emphasis` 条目 id，逗号分隔，可重复
- `--node-size` `id=width[,height]`，width 为 narrow/normal/wide，height 为 short/normal/tall

#### 渲染核对
```bash
npm run preview:charts                                 # 全部类型 → /tmp/agent-draw-<Type>.png
npm run preview:charts -- napkin /tmp/round            # 指定主题与输出目录
npm run baseline -- --check                            # 像素基线比对（改动渲染后必跑）
npm run baseline -- --write                            # 确认视觉改动是有意的后刷新基线
```

#### E2E
```bash
npm run build                                # E2E 打的是 dist/，必须先构建
npm run test:e2e -- --round "第1轮"
npm run test:e2e -- --round "第2轮" --compare "第1轮"
npm run test:e2e -- --round "第2轮" --skip-ai
```

- 产物落 `docs/e2e测试产物/第N轮测试/`
- `--compare` 固定从归档目录 `docs/e2e测试产物/` 取基准轮次
- `--skip-ai` 跳过真实模型调用，只跑确定性场景
- 无 `ANTHROPIC_API_KEY` 时 AI 场景自动标记为跳过，不算失败

#### 发布前
```bash
npm run pack:check                           # 检查 tarball 内容
npm run typecheck && npm test && npm run build
```
