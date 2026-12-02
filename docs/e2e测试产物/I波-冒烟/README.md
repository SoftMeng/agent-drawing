# I波-冒烟 E2E 测试报告

> **全部通过**，3 个场景无一失败 · 共 3 场景（通过 3，失败 0，跳过 0） · 用时 0.8s · 2026-12-02T05:35:37.736Z

## 产物导航
```
I波-冒烟/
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
| 接口 | 3 | 3 | 0 | 0 |

## 场景总表
| 分类 | 场景 | 结果 | 耗时 | 失败项 | 证据 |
| --- | --- | :-: | ---: | --- | --- |
| 接口 | CLI types 列出全部图表类型 | ✅ pass | 262ms | — | [日志](日志/cli-types.log) |
| 接口 | CLI --help 列出全部子命令 | ✅ pass | 267ms | — | [日志](日志/cli-help.log) |
| 接口 | CLI render --help 列出关键参数 | ✅ pass | 268ms | — | [日志](日志/cli-render-help.log) |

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
npx tsx scripts/e2e.ts --round "I波-冒烟"
```
