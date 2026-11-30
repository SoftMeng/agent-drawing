# 第15轮测试 E2E 测试报告

> **1 个场景未通过**，需查看下方问题清单 · 共 159 场景（通过 158，失败 1，跳过 0） · 用时 199.2s · 2026-11-30T05:59:41.156Z

## 产物导航
```
第15轮测试/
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

### 主题

![主题速览](产物/分类-主题.png)

### 配色

![配色速览](产物/分类-配色.png)

### 布局意图

![布局意图速览](产物/分类-布局意图.png)

### AI 抽取

![AI 抽取速览](产物/分类-AI抽取.png)

### 接口

![接口速览](产物/分类-接口.png)

### 边界与错误

![边界与错误速览](产物/分类-边界与错误.png)

## 分类统计
| 分类 | 场景 | 通过 | 失败 | 跳过 |
| --- | ---: | ---: | ---: | ---: |
| 图表类型 | 101 | 101 | 0 | 0 |
| 主题 | 5 | 5 | 0 | 0 |
| 配色 | 6 | 6 | 0 | 0 |
| 布局意图 | 8 | 8 | 0 | 0 |
| AI 抽取 | 11 | 11 | 0 | 0 |
| 接口 | 11 | 11 | 0 | 0 |
| 边界与错误 | 8 | 7 | 1 | 0 |
| 质量断言 | 7 | 7 | 0 | 0 |
| 可复现性 | 2 | 2 | 0 | 0 |

## 场景总表
| 分类 | 场景 | 结果 | 耗时 | 失败项 | 证据 |
| --- | --- | :-: | ---: | --- | --- |
| 图表类型 | Process 渲染 | ✅ pass | 935ms | — | [图](产物/图表类型/type-process.png) [日志](日志/type-process.log) |
| 图表类型 | Cycle 渲染 | ✅ pass | 690ms | — | [图](产物/图表类型/type-cycle.png) [日志](日志/type-cycle.log) |
| 图表类型 | Pyramid 渲染 | ✅ pass | 881ms | — | [图](产物/图表类型/type-pyramid.png) [日志](日志/type-pyramid.log) |
| 图表类型 | Timeline 渲染 | ✅ pass | 791ms | — | [图](产物/图表类型/type-timeline.png) [日志](日志/type-timeline.log) |
| 图表类型 | Table 渲染 | ✅ pass | 891ms | — | [图](产物/图表类型/type-table.png) [日志](日志/type-table.log) |
| 图表类型 | Bar 渲染 | ✅ pass | 613ms | — | [图](产物/图表类型/type-bar.png) [日志](日志/type-bar.log) |
| 图表类型 | Line 渲染 | ✅ pass | 803ms | — | [图](产物/图表类型/type-line.png) [日志](日志/type-line.log) |
| 图表类型 | Area 渲染 | ✅ pass | 830ms | — | [图](产物/图表类型/type-area.png) [日志](日志/type-area.log) |
| 图表类型 | Scatter 渲染 | ✅ pass | 635ms | — | [图](产物/图表类型/type-scatter.png) [日志](日志/type-scatter.log) |
| 图表类型 | Bubble 渲染 | ✅ pass | 703ms | — | [图](产物/图表类型/type-bubble.png) [日志](日志/type-bubble.log) |
| 图表类型 | Lollipop 渲染 | ✅ pass | 703ms | — | [图](产物/图表类型/type-lollipop.png) [日志](日志/type-lollipop.log) |
| 图表类型 | GroupedBar 渲染 | ✅ pass | 702ms | — | [图](产物/图表类型/type-groupedbar.png) [日志](日志/type-groupedbar.log) |
| 图表类型 | Waterfall 渲染 | ✅ pass | 712ms | — | [图](产物/图表类型/type-waterfall.png) [日志](日志/type-waterfall.log) |
| 图表类型 | Histogram 渲染 | ✅ pass | 645ms | — | [图](产物/图表类型/type-histogram.png) [日志](日志/type-histogram.log) |
| 图表类型 | BoxPlot 渲染 | ✅ pass | 677ms | — | [图](产物/图表类型/type-boxplot.png) [日志](日志/type-boxplot.log) |
| 图表类型 | Radar 渲染 | ✅ pass | 762ms | — | [图](产物/图表类型/type-radar.png) [日志](日志/type-radar.log) |
| 图表类型 | Funnel 渲染 | ✅ pass | 670ms | — | [图](产物/图表类型/type-funnel.png) [日志](日志/type-funnel.log) |
| 图表类型 | Heatmap 渲染 | ✅ pass | 684ms | — | [图](产物/图表类型/type-heatmap.png) [日志](日志/type-heatmap.log) |
| 图表类型 | Pareto 渲染 | ✅ pass | 746ms | — | [图](产物/图表类型/type-pareto.png) [日志](日志/type-pareto.log) |
| 图表类型 | StepLine 渲染 | ✅ pass | 796ms | — | [图](产物/图表类型/type-stepline.png) [日志](日志/type-stepline.log) |
| 图表类型 | Gauge 渲染 | ✅ pass | 634ms | — | [图](产物/图表类型/type-gauge.png) [日志](日志/type-gauge.log) |
| 图表类型 | SlopeChart 渲染 | ✅ pass | 705ms | — | [图](产物/图表类型/type-slopechart.png) [日志](日志/type-slopechart.log) |
| 图表类型 | Pie 渲染 | ✅ pass | 870ms | — | [图](产物/图表类型/type-pie.png) [日志](日志/type-pie.log) |
| 图表类型 | Donut 渲染 | ✅ pass | 624ms | — | [图](产物/图表类型/type-donut.png) [日志](日志/type-donut.log) |
| 图表类型 | Rose 渲染 | ✅ pass | 711ms | — | [图](产物/图表类型/type-rose.png) [日志](日志/type-rose.log) |
| 图表类型 | Wheel 渲染 | ✅ pass | 727ms | — | [图](产物/图表类型/type-wheel.png) [日志](日志/type-wheel.log) |
| 图表类型 | Flower 渲染 | ✅ pass | 697ms | — | [图](产物/图表类型/type-flower.png) [日志](日志/type-flower.log) |
| 图表类型 | Fan 渲染 | ✅ pass | 899ms | — | [图](产物/图表类型/type-fan.png) [日志](日志/type-fan.log) |
| 图表类型 | Universal 渲染 | ✅ pass | 874ms | — | [图](产物/图表类型/type-universal.png) [日志](日志/type-universal.log) |
| 图表类型 | Architecture 渲染 | ✅ pass | 1754ms | — | [图](产物/图表类型/type-architecture.png) [日志](日志/type-architecture.log) |
| 图表类型 | OrgChart 渲染 | ✅ pass | 843ms | — | [图](产物/图表类型/type-orgchart.png) [日志](日志/type-orgchart.log) |
| 图表类型 | Treemap 渲染 | ✅ pass | 773ms | — | [图](产物/图表类型/type-treemap.png) [日志](日志/type-treemap.log) |
| 图表类型 | Sunburst 渲染 | ✅ pass | 767ms | — | [图](产物/图表类型/type-sunburst.png) [日志](日志/type-sunburst.log) |
| 图表类型 | TreeHorizontal 渲染 | ✅ pass | 818ms | — | [图](产物/图表类型/type-treehorizontal.png) [日志](日志/type-treehorizontal.log) |
| 图表类型 | MindMap 渲染 | ✅ pass | 821ms | — | [图](产物/图表类型/type-mindmap.png) [日志](日志/type-mindmap.log) |
| 图表类型 | Dendrogram 渲染 | ✅ pass | 823ms | — | [图](产物/图表类型/type-dendrogram.png) [日志](日志/type-dendrogram.log) |
| 图表类型 | Icicle 渲染 | ✅ pass | 835ms | — | [图](产物/图表类型/type-icicle.png) [日志](日志/type-icicle.log) |
| 图表类型 | BubbleHierarchy 渲染 | ✅ pass | 812ms | — | [图](产物/图表类型/type-bubblehierarchy.png) [日志](日志/type-bubblehierarchy.log) |
| 图表类型 | Kanban 渲染 | ✅ pass | 868ms | — | [图](产物/图表类型/type-kanban.png) [日志](日志/type-kanban.log) |
| 图表类型 | Swimlane 渲染 | ✅ pass | 890ms | — | [图](产物/图表类型/type-swimlane.png) [日志](日志/type-swimlane.log) |
| 图表类型 | Swot 渲染 | ✅ pass | 881ms | — | [图](产物/图表类型/type-swot.png) [日志](日志/type-swot.log) |
| 图表类型 | ArcDiagram 渲染 | ✅ pass | 701ms | — | [图](产物/图表类型/type-arcdiagram.png) [日志](日志/type-arcdiagram.log) |
| 图表类型 | SequenceDiagram 渲染 | ✅ pass | 822ms | — | [图](产物/图表类型/type-sequencediagram.png) [日志](日志/type-sequencediagram.log) |
| 图表类型 | Sankey 渲染 | ✅ pass | 726ms | — | [图](产物/图表类型/type-sankey.png) [日志](日志/type-sankey.log) |
| 图表类型 | Violin 渲染 | ✅ pass | 638ms | — | [图](产物/图表类型/type-violin.png) [日志](日志/type-violin.log) |
| 图表类型 | Dumbbell 渲染 | ✅ pass | 713ms | — | [图](产物/图表类型/type-dumbbell.png) [日志](日志/type-dumbbell.log) |
| 图表类型 | Tornado 渲染 | ✅ pass | 803ms | — | [图](产物/图表类型/type-tornado.png) [日志](日志/type-tornado.log) |
| 图表类型 | Waffle 渲染 | ✅ pass | 704ms | — | [图](产物/图表类型/type-waffle.png) [日志](日志/type-waffle.log) |
| 图表类型 | KpiCard 渲染 | ✅ pass | 869ms | — | [图](产物/图表类型/type-kpicard.png) [日志](日志/type-kpicard.log) |
| 图表类型 | ProgressRing 渲染 | ✅ pass | 709ms | — | [图](产物/图表类型/type-progressring.png) [日志](日志/type-progressring.log) |
| 图表类型 | ProsCons 渲染 | ✅ pass | 783ms | — | [图](产物/图表类型/type-proscons.png) [日志](日志/type-proscons.log) |
| 图表类型 | Pest 渲染 | ✅ pass | 823ms | — | [图](产物/图表类型/type-pest.png) [日志](日志/type-pest.log) |
| 图表类型 | StateMachine 渲染 | ✅ pass | 861ms | — | [图](产物/图表类型/type-statemachine.png) [日志](日志/type-statemachine.log) |
| 图表类型 | ErDiagram 渲染 | ✅ pass | 738ms | — | [图](产物/图表类型/type-erdiagram.png) [日志](日志/type-erdiagram.log) |
| 图表类型 | NetworkTopology 渲染 | ✅ pass | 770ms | — | [图](产物/图表类型/type-networktopology.png) [日志](日志/type-networktopology.log) |
| 图表类型 | QuoteCard 渲染 | ✅ pass | 846ms | — | [图](产物/图表类型/type-quotecard.png) [日志](日志/type-quotecard.log) |
| 图表类型 | DecisionTree 渲染 | ✅ pass | 803ms | — | [图](产物/图表类型/type-decisiontree.png) [日志](日志/type-decisiontree.log) |
| 图表类型 | FeatureGrid 渲染 | ✅ pass | 731ms | — | [图](产物/图表类型/type-featuregrid.png) [日志](日志/type-featuregrid.log) |
| 图表类型 | BusinessModelCanvas 渲染 | ✅ pass | 972ms | — | [图](产物/图表类型/type-businessmodelcanvas.png) [日志](日志/type-businessmodelcanvas.log) |
| 图表类型 | RadialBar 渲染 | ✅ pass | 727ms | — | [图](产物/图表类型/type-radialbar.png) [日志](日志/type-radialbar.log) |
| 图表类型 | Chord 渲染 | ✅ pass | 711ms | — | [图](产物/图表类型/type-chord.png) [日志](日志/type-chord.log) |
| 图表类型 | StripPlot 渲染 | ✅ pass | 623ms | — | [图](产物/图表类型/type-stripplot.png) [日志](日志/type-stripplot.log) |
| 图表类型 | PopulationPyramid 渲染 | ✅ pass | 661ms | — | [图](产物/图表类型/type-populationpyramid.png) [日志](日志/type-populationpyramid.log) |
| 图表类型 | Gantt 渲染 | ✅ pass | 1044ms | — | [图](产物/图表类型/type-gantt.png) [日志](日志/type-gantt.log) |
| 图表类型 | Roadmap 渲染 | ✅ pass | 1118ms | — | [图](产物/图表类型/type-roadmap.png) [日志](日志/type-roadmap.log) |
| 图表类型 | NetworkMatrix 渲染 | ✅ pass | 744ms | — | [图](产物/图表类型/type-networkmatrix.png) [日志](日志/type-networkmatrix.log) |
| 图表类型 | StackArea 渲染 | ✅ pass | 695ms | — | [图](产物/图表类型/type-stackarea.png) [日志](日志/type-stackarea.log) |
| 图表类型 | TimelineVertical 渲染 | ✅ pass | 994ms | — | [图](产物/图表类型/type-timelinevertical.png) [日志](日志/type-timelinevertical.log) |
| 图表类型 | MultiLine 渲染 | ✅ pass | 740ms | — | [图](产物/图表类型/type-multiline.png) [日志](日志/type-multiline.log) |
| 图表类型 | MultiRadar 渲染 | ✅ pass | 734ms | — | [图](产物/图表类型/type-multiradar.png) [日志](日志/type-multiradar.log) |
| 图表类型 | ProgressList 渲染 | ✅ pass | 771ms | — | [图](产物/图表类型/type-progresslist.png) [日志](日志/type-progresslist.log) |
| 图表类型 | Sparkline 渲染 | ✅ pass | 666ms | — | [图](产物/图表类型/type-sparkline.png) [日志](日志/type-sparkline.log) |
| 图表类型 | Quadrant 渲染 | ✅ pass | 686ms | — | [图](产物/图表类型/type-quadrant.png) [日志](日志/type-quadrant.log) |
| 图表类型 | BubbleScatter 渲染 | ✅ pass | 787ms | — | [图](产物/图表类型/type-bubblescatter.png) [日志](日志/type-bubblescatter.log) |
| 图表类型 | StackedBar 渲染 | ✅ pass | 625ms | — | [图](产物/图表类型/type-stackedbar.png) [日志](日志/type-stackedbar.log) |
| 图表类型 | StackedBarHorizontal 渲染 | ✅ pass | 737ms | — | [图](产物/图表类型/type-stackedbarhorizontal.png) [日志](日志/type-stackedbarhorizontal.log) |
| 图表类型 | CalendarHeatmap 渲染 | ✅ pass | 738ms | — | [图](产物/图表类型/type-calendarheatmap.png) [日志](日志/type-calendarheatmap.log) |
| 图表类型 | DualAxis 渲染 | ✅ pass | 823ms | — | [图](产物/图表类型/type-dualaxis.png) [日志](日志/type-dualaxis.log) |
| 图表类型 | Benchmark 渲染 | ✅ pass | 769ms | — | [图](产物/图表类型/type-benchmark.png) [日志](日志/type-benchmark.log) |
| 图表类型 | Fishbone 渲染 | ✅ pass | 881ms | — | [图](产物/图表类型/type-fishbone.png) [日志](日志/type-fishbone.log) |
| 图表类型 | Venn 渲染 | ✅ pass | 729ms | — | [图](产物/图表类型/type-venn.png) [日志](日志/type-venn.log) |
| 图表类型 | BumpChart 渲染 | ✅ pass | 729ms | — | [图](产物/图表类型/type-bumpchart.png) [日志](日志/type-bumpchart.log) |
| 图表类型 | StackedBarPercent 渲染 | ✅ pass | 713ms | — | [图](产物/图表类型/type-stackedbarpercent.png) [日志](日志/type-stackedbarpercent.log) |
| 图表类型 | Alluvial 渲染 | ✅ pass | 808ms | — | [图](产物/图表类型/type-alluvial.png) [日志](日志/type-alluvial.log) |
| 图表类型 | CumulativeArea 渲染 | ✅ pass | 738ms | — | [图](产物/图表类型/type-cumulativearea.png) [日志](日志/type-cumulativearea.log) |
| 图表类型 | ConfusionMatrix 渲染 | ✅ pass | 684ms | — | [图](产物/图表类型/type-confusionmatrix.png) [日志](日志/type-confusionmatrix.log) |
| 图表类型 | Burndown 渲染 | ✅ pass | 632ms | — | [图](产物/图表类型/type-burndown.png) [日志](日志/type-burndown.log) |
| 图表类型 | Kline 渲染 | ✅ pass | 676ms | — | [图](产物/图表类型/type-kline.png) [日志](日志/type-kline.log) |
| 图表类型 | RangeBar 渲染 | ✅ pass | 685ms | — | [图](产物/图表类型/type-rangebar.png) [日志](日志/type-rangebar.log) |
| 图表类型 | CompareCards 渲染 | ✅ pass | 915ms | — | [图](产物/图表类型/type-comparecards.png) [日志](日志/type-comparecards.log) |
| 图表类型 | PriorityMatrix 渲染 | ✅ pass | 897ms | — | [图](产物/图表类型/type-prioritymatrix.png) [日志](日志/type-prioritymatrix.log) |
| 图表类型 | DependencyGraph 渲染 | ✅ pass | 870ms | — | [图](产物/图表类型/type-dependencygraph.png) [日志](日志/type-dependencygraph.log) |
| 图表类型 | Milestone 渲染 | ✅ pass | 707ms | — | [图](产物/图表类型/type-milestone.png) [日志](日志/type-milestone.log) |
| 图表类型 | Honeycomb 渲染 | ✅ pass | 670ms | — | [图](产物/图表类型/type-honeycomb.png) [日志](日志/type-honeycomb.log) |
| 图表类型 | CorrelationMatrix 渲染 | ✅ pass | 792ms | — | [图](产物/图表类型/type-correlationmatrix.png) [日志](日志/type-correlationmatrix.log) |
| 图表类型 | DivergingBar 渲染 | ✅ pass | 797ms | — | [图](产物/图表类型/type-divergingbar.png) [日志](日志/type-divergingbar.log) |
| 图表类型 | GoalBoard 渲染 | ✅ pass | 1005ms | — | [图](产物/图表类型/type-goalboard.png) [日志](日志/type-goalboard.log) |
| 图表类型 | BulletChart 渲染 | ✅ pass | 898ms | — | [图](产物/图表类型/type-bulletchart.png) [日志](日志/type-bulletchart.log) |
| 图表类型 | DotPlot 渲染 | ✅ pass | 663ms | — | [图](产物/图表类型/type-dotplot.png) [日志](日志/type-dotplot.log) |
| 图表类型 | Marimekko 渲染 | ✅ pass | 775ms | — | [图](产物/图表类型/type-marimekko.png) [日志](日志/type-marimekko.log) |
| 图表类型 | Architecture 参考结构：分区 2×2 分组 + 纵向清单 + 通栏 | ✅ pass | 1732ms | — | [图](产物/图表类型/type-architecture-reference.png) [日志](日志/type-architecture-reference.log) |
| 主题 | clean 主题 | ✅ pass | 887ms | — | [图](产物/主题/theme-clean.png) [日志](日志/theme-clean.log) |
| 主题 | napkin 主题 | ✅ pass | 882ms | — | [图](产物/主题/theme-napkin.png) [日志](日志/theme-napkin.log) |
| 主题 | marker 主题 | ✅ pass | 915ms | — | [图](产物/主题/theme-marker.png) [日志](日志/theme-marker.log) |
| 主题 | editorial 主题 | ✅ pass | 1334ms | — | [图](产物/主题/theme-editorial.png) [日志](日志/theme-editorial.log) |
| 主题 | 四套主题产出互不相同 | ✅ pass | 1ms | — | — |
| 配色 | 配色 0 | ✅ pass | 887ms | — | [图](产物/配色/palette-0.png) [日志](日志/palette-0.log) |
| 配色 | 配色 1 | ✅ pass | 908ms | — | [图](产物/配色/palette-1.png) [日志](日志/palette-1.log) |
| 配色 | 配色 2 | ✅ pass | 912ms | — | [图](产物/配色/palette-2.png) [日志](日志/palette-2.log) |
| 配色 | 配色 3 | ✅ pass | 868ms | — | [图](产物/配色/palette-3.png) [日志](日志/palette-3.log) |
| 配色 | 配色 4 | ✅ pass | 900ms | — | [图](产物/配色/palette-4.png) [日志](日志/palette-4.log) |
| 配色 | 五组配色产出互不相同 | ✅ pass | 1ms | — | — |
| 布局意图 | density 改变排版疏密 | ✅ pass | 2703ms | — | [图](产物/布局意图/layout-density-base.png) [图](产物/布局意图/layout-density-compact.png) [图](产物/布局意图/layout-density-spacious.png) [日志](日志/layout-density-base.log) [日志](日志/layout-density-compact.log) [日志](日志/layout-density-spacious.log) |
| 布局意图 | direction 改变主流向 | ✅ pass | 1570ms | — | [图](产物/布局意图/layout-direction-base.png) [图](产物/布局意图/layout-direction-vertical.png) [日志](日志/layout-direction-base.log) [日志](日志/layout-direction-vertical.log) |
| 布局意图 | emphasis 突出指定条目 | ✅ pass | 1772ms | — | [图](产物/布局意图/layout-emphasis-base.png) [图](产物/布局意图/layout-emphasis-on.png) [日志](日志/layout-emphasis-base.log) [日志](日志/layout-emphasis-on.log) |
| 布局意图 | emphasis 在条形图中压低其余条目 | ✅ pass | 1295ms | — | [图](产物/布局意图/layout-emphasis-bar-base.png) [图](产物/布局意图/layout-emphasis-bar-on.png) [日志](日志/layout-emphasis-bar-base.log) [日志](日志/layout-emphasis-bar-on.log) |
| 布局意图 | node-size 改变节点尺寸 | ✅ pass | 1824ms | — | [图](产物/布局意图/layout-node-size-base.png) [图](产物/布局意图/layout-node-size-wide.png) [日志](日志/layout-node-size-base.log) [日志](日志/layout-node-size-wide.log) |
| 布局意图 | 未给布局意图时产出不变 | ✅ pass | 1819ms | — | [图](产物/布局意图/layout-neutral-base.png) [图](产物/布局意图/layout-neutral-balanced.png) [日志](日志/layout-neutral-base.log) [日志](日志/layout-neutral-balanced.log) |
| 布局意图 | 非法档位被拒绝 | ✅ pass | 229ms | — | [日志](日志/layout-invalid.log) |
| 布局意图 | layout 命令列出布局词表 | ✅ pass | 229ms | — | [日志](日志/layout-vocabulary.log) |
| AI 抽取 | 线性流程 → Process | ✅ pass | 6529ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-process.png) [日志](日志/ai-process.log) |
| AI 抽取 | 时间推进 → Timeline | ✅ pass | 2747ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-timeline.png) [日志](日志/ai-timeline.log) |
| AI 抽取 | 关键节点 → Milestone | ✅ pass | 6619ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-milestone.png) [日志](日志/ai-milestone.log) |
| AI 抽取 | 版本规划 → Roadmap | ✅ pass | 6013ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-roadmap.png) [日志](日志/ai-roadmap.log) |
| AI 抽取 | 逐项对比 → Table | ✅ pass | 5402ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-table.png) [日志](日志/ai-table.log) |
| AI 抽取 | 循环闭环 → Cycle | ✅ pass | 4932ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-cycle.png) [日志](日志/ai-cycle.log) |
| AI 抽取 | 分层架构 → Architecture | ✅ pass | 10832ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-architecture.png) [日志](日志/ai-architecture.log) |
| AI 抽取 | 实际对目标 → BulletChart | ✅ pass | 5624ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-bullet.png) [日志](日志/ai-bullet.log) |
| AI 抽取 | 正负倾向 → DivergingBar | ✅ pass | 16395ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-diverging.png) [日志](日志/ai-diverging.log) |
| AI 抽取 | 分类拼图 → Honeycomb | ✅ pass | 7110ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-honeycomb.png) [日志](日志/ai-honeycomb.log) |
| AI 抽取 | 指标相关性 → CorrelationMatrix | ✅ pass | 6632ms | —<br><sub>调用端点 http://127.0.0.1:5000/v1</sub> | [图](产物/AI抽取/ai-correlation.png) [日志](日志/ai-correlation.log) |
| 接口 | CLI types 列出全部图表类型 | ✅ pass | 235ms | — | [日志](日志/cli-types.log) |
| 接口 | CLI themes 列出主题与配色 | ✅ pass | 223ms | — | [日志](日志/cli-themes.log) |
| 接口 | CLI providers 列出 provider | ✅ pass | 219ms | — | [日志](日志/cli-providers.log) |
| 接口 | CLI doctor 输出环境自检项 | ✅ pass | 226ms | — | [日志](日志/cli-doctor.log) |
| 接口 | CLI --version 输出语义化版本 | ✅ pass | 222ms | — | [日志](日志/cli-version.log) |
| 接口 | CLI --help 列出全部子命令 | ✅ pass | 228ms | — | [日志](日志/cli-help.log) |
| 接口 | CLI render --help 列出关键参数 | ✅ pass | 231ms | — | [日志](日志/cli-render-help.log) |
| 接口 | MCP 暴露三个工具 | ✅ pass | 270ms | — | — |
| 接口 | MCP list_diagram_types 返回全部类型 | ✅ pass | 268ms | — | — |
| 接口 | MCP list_themes 返回主题与配色 | ✅ pass | 250ms | — | — |
| 接口 | MCP render_diagram 产出图片 | ✅ pass | 489ms | — | [图](产物/接口/mcp-render.png) |
| 边界与错误 | 单条目流程图 | ✅ pass | 661ms | — | [图](产物/边界与错误/edge-single.png) [日志](日志/edge-single.log) |
| 边界与错误 | 12 条目流程图 | ✅ pass | 1801ms | — | [图](产物/边界与错误/edge-twelve.png) [日志](日志/edge-twelve.log) |
| 边界与错误 | 超长标签与描述 | ✅ pass | 812ms | — | [图](产物/边界与错误/edge-long-text.png) [日志](日志/edge-long-text.log) |
| 边界与错误 | 中英混排 | ✅ pass | 806ms | — | [图](产物/边界与错误/edge-mixed-script.png) [日志](日志/edge-mixed-script.log) |
| 边界与错误 | 非法 --type 必须报错 | ✅ pass | 225ms | — | [日志](日志/err-invalid-type.log) |
| 边界与错误 | 缺少 AI 凭据必须报错 | ❌ fail | 8520ms | 报错信息指明缺少凭据 | [日志](日志/err-no-provider.log) |
| 边界与错误 | 空数据必须报错而非出空白图 | ✅ pass | 220ms | — | [日志](日志/err-empty-data.log) |
| 边界与错误 | 输入文件不存在必须报错 | ✅ pass | 238ms | — | [日志](日志/err-missing-file.log) |
| 质量断言 | Process 行均衡：各性行数差 ≤ 1 | ✅ pass | 273ms | — | [日志](日志/quality-process-balance.log) |
| 质量断言 | 深色填充节点的文字为浅色 | ✅ pass | 244ms | — | [日志](日志/quality-contrast.log) |
| 质量断言 | Cycle 每条弧都有可见长度 | ✅ pass | 234ms | — | [日志](日志/quality-cycle-arcs.log) |
| 质量断言 | Fan 有中心枢纽且标题入画 | ✅ pass | 229ms | — | [日志](日志/quality-fan-hub.log) |
| 质量断言 | Architecture 分区 / 分组 / 条目层级齐全 | ✅ pass | 250ms | — | [日志](日志/quality-architecture-structure.log) |
| 质量断言 | OrgChart 根在上、层级向下展开 | ✅ pass | 240ms | — | [日志](日志/quality-orgchart-depth.log) |
| 质量断言 | Sunburst 每个条目一段扇形 | ✅ pass | 223ms | — | [日志](日志/quality-sunburst-arcs.log) |
| 可复现性 | 同 seed 两次渲染字节一致 | ✅ pass | 1336ms | — | [日志](日志/repro-same-seed.log) |
| 可复现性 | 不同 seed 产出不同 | ✅ pass | 1350ms | — | [日志](日志/repro-different-seed.log) |

## 问题清单

### 1. 缺少 AI 凭据必须报错
- **归因**：产品缺陷
- **失败项**：报错信息指明缺少凭据 — (node:38446) Warning: AI SDK Warning System: To turn off warning logging, set the AI_SDK_LOG_WARNINGS global to false.
(Use `node --trace-warnings ...` to show 
- **证据**：[err-no-provider.log](日志/err-no-provider.log)

## 与「第14轮测试」对比
修复 0 · 回归 1 · 新增 0 · 仍失败 1 · 未执行 0
- ❌ 回归：err-no-provider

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
      "configured": false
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
npx tsx scripts/e2e.ts --round "第15轮测试"
```
