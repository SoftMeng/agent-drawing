# D波-导出冒烟 E2E 测试报告

> **全部通过**，4 个场景无一失败 · 共 4 场景（通过 4，失败 0，跳过 0） · 用时 5.9s · 2026-12-01T13:51:22.001Z

## 产物导航
```
D波-导出冒烟/
├── README.md              本报告：结论、统计、场景总表
├── 报告.json              机器可读结果（脚本消费）
├── 产物/
│   ├── 分类-<类别>.png    每个分类的速览拼图（先看这里）
│   └── <类别>/            该分类的场景产物：图片 / SVG / 输入数据
└── 日志/                  每个场景的原始命令输出（stdout / stderr / 退出码）
```

## 分类速览

### 导出产物

![导出产物速览](产物/分类-导出产物.png)

## 分类统计
| 分类 | 场景 | 通过 | 失败 | 跳过 |
| --- | ---: | ---: | ---: | ---: |
| 导出产物 | 4 | 4 | 0 | 0 |

## 场景总表
| 分类 | 场景 | 结果 | 耗时 | 失败项 | 证据 |
| --- | --- | :-: | ---: | --- | --- |
| 导出产物 | 内嵌数据：PNG 取出后重渲染逐字节一致 | ✅ pass | 2634ms | — | [图](产物/导出产物/export-embed-data.png) [日志](日志/export-embed-data.log) |
| 导出产物 | 透明底：PNG 是 RGBA，SVG 不画背景 | ✅ pass | 1127ms | — | [图](产物/导出产物/export-transparent.png) [日志](日志/export-transparent.log) |
| 导出产物 | 字体内嵌：SVG 带 @font-face，未开启时没有 | ✅ pass | 587ms | — | [日志](日志/export-embed-fonts.log) |
| 导出产物 | 留白：画布尺寸不变，内容区缩小 | ✅ pass | 1562ms | — | [图](产物/导出产物/export-border.png) [日志](日志/export-border.log) |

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
npx tsx scripts/e2e.ts --round "D波-导出冒烟"
```
