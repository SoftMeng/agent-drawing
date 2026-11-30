import pathlib

NEW = [
    ("Burnup", "burnup", "burnupDefinition"),
    ("CumulativeFlow", "cumulative-flow", "cumulativeFlowDefinition"),
    ("ThroughputChart", "throughput-chart", "throughputChartDefinition"),
    ("CycleTimeScatter", "cycle-time-scatter", "cycleTimeScatterDefinition"),
    ("DurationChart", "duration-chart", "durationChartDefinition"),
    ("ActivityStrip", "activity-strip", "activityStripDefinition"),
    ("SeasonalityHeatmap", "seasonality-heatmap", "seasonalityHeatmapDefinition"),
    ("ReleaseTimeline", "release-timeline", "releaseTimelineDefinition"),
    ("TimeBudget", "time-budget", "timeBudgetDefinition"),
    ("WaitTimeChart", "wait-time-chart", "waitTimeChartDefinition"),
]

path = pathlib.Path('src/core/charts/registry.ts')
source = path.read_text()
imports = "\n".join(
    "import { " + definition + " } from './" + module + ".js';" for _, module, definition in NEW
)
anchor = "import { neighborhoodGraphDefinition } from './neighborhood-graph.js';"
assert anchor in source, 'import anchor missing'
source = source.replace(anchor, anchor + "\n" + imports, 1)
entries = "\n".join("  " + definition + "," for _, _, definition in NEW)
tail = "  neighborhoodGraphDefinition,\n] as const;"
assert tail in source, 'array anchor missing'
source = source.replace(tail, "  neighborhoodGraphDefinition,\n" + entries + "\n] as const;", 1)
path.write_text(source)
print('registry updated')
