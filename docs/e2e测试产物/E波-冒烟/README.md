# E波-冒烟 E2E 测试报告

> **全部通过**，4 个场景无一失败 · 共 4 场景（通过 4，失败 0，跳过 0） · 用时 1.4s · 2026-12-01T16:54:20.826Z

## 产物导航
```
E波-冒烟/
├── README.md              本报告：结论、统计、场景总表
├── 报告.json              机器可读结果（脚本消费）
├── 产物/
│   ├── 分类-<类别>.png    每个分类的速览拼图（先看这里）
│   └── <类别>/            该分类的场景产物：图片 / SVG / 输入数据
└── 日志/                  每个场景的原始命令输出（stdout / stderr / 退出码）
```

## 分类统计
| 分类 | 场景 | 通过 | 失败 | 跳过 |
| --- | ---: | ---: | ---: | ---: |
| 数据契约 | 2 | 2 | 0 | 0 |
| 边界与错误 | 2 | 2 | 0 | 0 |

## 场景总表
| 分类 | 场景 | 结果 | 耗时 | 失败项 | 证据 |
| --- | --- | :-: | ---: | --- | --- |
| 数据契约 | 修复必须可观测：补 id / 裁文本 / 丢悬空边各报各的数 | ✅ pass | 484ms | — | [日志](日志/data-repairs-visible.log) |
| 数据契约 | 悬空边被丢弃并计数：不为不存在的节点造幽灵 | ✅ pass | 404ms | — | [日志](日志/data-dangling-edge.log) |
| 边界与错误 | 空数据必须报错而非出空白图 | ✅ pass | 250ms | — | [日志](日志/err-empty-data.log) |
| 边界与错误 | 排版失败必须与数据不可用区分开 | ✅ pass | 249ms | — | [日志](日志/err-layout-cycle.log) |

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
npx tsx scripts/e2e.ts --round "E波-冒烟"
```
