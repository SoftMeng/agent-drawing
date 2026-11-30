### Quality Gates

#### 提交前（必过）
```bash
npm run typecheck && npm test && npm run build
```
任一失败即不通过。

#### 按改动范围追加
| 改动 | 追加门禁 |
|---|---|
| `core/primitives/` `core/text/` `core/shape/` `core/charts/` `core/design/` | `npm run baseline -- --check` + `npm run preview:charts` 并逐张看图 |
| `core/layout/` | 加「意图改变几何」单测 + 看带布局意图的图 |
| `cli/` `mcp/` `core/ai/` | `npm run test:e2e -- --round "第N轮"` |
| 公共 API 或依赖 | `npm run pack:check` |
| 文档 | 通读一遍，确认命令能跑 |

#### 自检清单
- [ ] 没有把 `undefined` / `NaN` 写进 SVG
- [ ] 没有新增 `Math.random()` 或 `Date.now()` 到渲染链路
- [ ] 没有引入 foreignObject
- [ ] 新文件 ≤ 300 行；超出则视为需要拆分
- [ ] 依赖方向未反转，`core/` 未 import 入口层
- [ ] 图表文件没有手写 `el('circle'|'rect'|'path')`
- [ ] 新增图表类型没有改动 registry、schema 或入口层枚举
- [ ] 错误路径仍然明确报错，没有静默降级
- [ ] 注释只写结论，没有过程与原因
- [ ] 三入口产出一致（改动涉及入口时）

#### 禁止
- 以「先跳过」「留到下次」「先出 DEMO」为由缩减门禁
- 为了让测试通过而修改断言去迁就实现
- 在未看图的情况下声称渲染效果已验证
