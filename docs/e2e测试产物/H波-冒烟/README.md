# H波-冒烟 E2E 测试报告

> **全部通过**，3 个场景无一失败 · 共 3 场景（通过 3，失败 0，跳过 0） · 用时 3.7s · 2026-12-02T04:06:25.860Z

## 产物导航
```
H波-冒烟/
├── README.md              本报告：结论、统计、场景总表
├── 报告.json              机器可读结果（脚本消费）
├── 产物/
│   ├── 分类-<类别>.png    每个分类的速览拼图（先看这里）
│   └── <类别>/            该分类的场景产物：图片 / SVG / 输入数据
└── 日志/                  每个场景的原始命令输出（stdout / stderr / 退出码）
```

## 分类速览

### 图表类型

![图表类型速览](产物/分类-图表类型.png)

## 分类统计
| 分类 | 场景 | 通过 | 失败 | 跳过 |
| --- | ---: | ---: | ---: | ---: |
| 图表类型 | 3 | 3 | 0 | 0 |

## 场景总表
| 分类 | 场景 | 结果 | 耗时 | 失败项 | 证据 |
| --- | --- | :-: | ---: | --- | --- |
| 图表类型 | Process 渲染 | ✅ pass | 1001ms | — | [图](产物/图表类型/type-process.png) [日志](日志/type-process.log) |
| 图表类型 | TeamRoster 渲染 | ✅ pass | 1301ms | — | [图](产物/图表类型/type-teamroster.png) [日志](日志/type-teamroster.log) |
| 图表类型 | QuoteWall 渲染 | ✅ pass | 1424ms | — | [图](产物/图表类型/type-quotewall.png) [日志](日志/type-quotewall.log) |

## 问题清单

本轮无失败场景。

## 环境
```json
{
  "node": "v22.23.5",
  "platform": "darwin arm64",
  "cli": "dist/cli/main.js",
  "aiEndpoint": "http://127.0.0.1:5000/v1",
  "providers": [
    {
      "id": "openai-compatible",
      "configured": true
    },
    {
      "id": "anthropic",
      "configured": true
    },
    {
      "id": "google",
      "configured": false
    }
  ]
}
```

## 复现本轮
```bash
npm run build
npx tsx scripts/e2e.ts --round "H波-冒烟"
```
