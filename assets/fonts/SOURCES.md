# 随包字体

图表的拉丁文字由这些字体渲染，字宽度量表也由它们生成（`npx tsx scripts/generate-font-metrics.ts` → `src/core/theme/font-metrics.ts`）。
度量与渲染同源，才谈得上「文字装得进框、居中不偏」。

| 主题 | 字体 | 字重 | 许可 |
| --- | --- | --- | --- |
| clean | Inter | 400 / 700 | SIL OFL 1.1（`licenses/inter-OFL.txt`） |
| sketch | Caveat | 400 / 700 | SIL OFL 1.1（`licenses/caveat-OFL.txt`） |
| marker | Permanent Marker | 400 | Apache License 2.0（`licenses/permanent-marker-Apache-2.0.txt`） |
| serif | Source Serif 4 | 400 / 700 | SIL OFL 1.1（`licenses/source-serif-4-OFL.txt`） |

## 来源

文件取自 Google Fonts 提供的静态 TTF：

- Inter：`https://fonts.gstatic.com/s/inter/v20/`（family `Inter`，weights 400/700）
- Caveat：`https://fonts.gstatic.com/s/caveat/v23/`（family `Caveat`，weights 400/700）
- Permanent Marker：`https://fonts.gstatic.com/s/permanentmarker/v16/`（family `Permanent Marker`，weight 400）
- Source Serif 4：`https://fonts.gstatic.com/s/sourceserif4/v15/`（family `Source Serif 4`，weights 400/700）

## 中文

中文不随包：走系统字体（PingFang SC / 微软雅黑 / Noto Sans SC）。
中文是全角，任何中文字体的前进宽度都是 1em，度量天然精确，不需要随包。
手写主题的中文想要手绘效果，用 `--font-dir` 指向一个中文手写字体目录即可。

## 换字体

1. 把新的 TTF 放进 `assets/fonts/src/`，在 `scripts/generate-font-metrics.ts` 的 `SOURCES` 里登记；
2. 跑 `npx tsx scripts/generate-font-metrics.ts`；
3. 在 `src/core/theme/fonts.ts` 的字体栈里把它放到首位（其余名字留作浏览器端兜底）。
