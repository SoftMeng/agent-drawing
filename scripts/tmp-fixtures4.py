import pathlib

TREE = """[
        { id: 't1', label: '平台' },
        { id: 't2', label: '交易', parentId: 't1', value: 40 },
        { id: 't3', label: '内容', parentId: 't1', value: 36 },
        { id: 't4', label: '增长', parentId: 't1', value: 24 },
        { id: 't5', label: '支付', parentId: 't2', value: 22 },
        { id: 't6', label: '履约', parentId: 't2', value: 18 },
        { id: 't7', label: '创作', parentId: 't3', value: 20 },
        { id: 't8', label: '审核', parentId: 't3', value: 16 },
        { id: 't9', label: '拉新', parentId: 't4', value: 14 },
        { id: 't10', label: '留存', parentId: 't4', value: 10 },
        { id: 't11', label: '分账', parentId: 't5', value: 12 },
        { id: 't12', label: '对账', parentId: 't5', value: 10 },
      ]"""

BODIES = {
    "CirclePacking": TREE,
    "IndentedTree": TREE,
    "TreeTable": TREE,
    "TreeCompare": TREE,
    "TreemapCompare": TREE,
    "NestedOutline": TREE,
    "DepthHistogram": TREE,
    "BranchBalance": TREE,
    "HierarchicalFlow": TREE,
    "AncestorPath": TREE,
}


def insert(path, entries):
    target = pathlib.Path(path)
    lines = target.read_text().split('\n')
    start = next(
        index
        for index, line in enumerate(lines)
        if line.startswith('export const TYPE_FIXTURES')
        or line.startswith('export const CHART_FIXTURES')
    )
    end = next(index for index in range(start + 1, len(lines)) if lines[index] == '};')
    lines[end:end] = entries
    target.write_text('\n'.join(lines))


chart_entries = ['  ' + name + ": {\n    title: '平台能力层级',\n    items: " + body + ",\n  }," for name, body in BODIES.items()]
e2e_entries = [
    '  ' + name + ": {\n    file: '" + module + ".json',\n    data: {\n      title: '平台能力层级',\n      items: " + body + ",\n    },\n  },"
    for name, module, body in [(name, module, BODIES[name]) for name, module, _ in NEW]
]

insert('tests/fixtures/charts.ts', chart_entries)
insert('scripts/e2e/fixtures.ts', e2e_entries)
print('fixtures updated')
