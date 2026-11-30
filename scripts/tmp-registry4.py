import pathlib

NEW = [
    ("CirclePacking", "circle-packing", "circlePackingDefinition"),
    ("IndentedTree", "indented-tree", "indentedTreeDefinition"),
    ("TreeTable", "tree-table", "treeTableDefinition"),
    ("TreeCompare", "tree-compare", "treeCompareDefinition"),
    ("TreemapCompare", "treemap-compare", "treemapCompareDefinition"),
    ("NestedOutline", "nested-outline", "nestedOutlineDefinition"),
    ("DepthHistogram", "depth-histogram", "depthHistogramDefinition"),
    ("BranchBalance", "branch-balance", "branchBalanceDefinition"),
    ("HierarchicalFlow", "hierarchical-flow", "hierarchicalFlowDefinition"),
    ("AncestorPath", "ancestor-path", "ancestorPathDefinition"),
]

path = pathlib.Path('src/core/charts/registry.ts')
source = path.read_text()
imports = "\n".join(
    "import { " + definition + " } from './" + module + ".js';" for _, module, definition in NEW
)
anchor = "import { waitTimeChartDefinition } from './wait-time-chart.js';"
assert anchor in source, 'import anchor missing'
source = source.replace(anchor, anchor + "\n" + imports, 1)
entries = "\n".join("  " + definition + "," for _, _, definition in NEW)
tail = "  waitTimeChartDefinition,\n] as const;"
assert tail in source, 'array anchor missing'
source = source.replace(tail, "  waitTimeChartDefinition,\n" + entries + "\n] as const;", 1)
path.write_text(source)
print('registry updated')
