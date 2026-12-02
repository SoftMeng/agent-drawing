/**
 * 测量 draw.io 内置模板库的「组合规模」。
 *
 * 回答三个问题，都用内置模板的事实回答，不靠印象：
 *   1. 一张复杂图有多少个单元（cell）？
 *   2. 它用了多少种「几何/行为」样式？—— 去掉颜色与字体后的不同 style 串，即视觉词汇量
 *   3. 它用了多少种颜色？
 *
 * 模板的 diagram 体是 deflate + base64 + percent-encoding 三层，解码顺序不能反。
 *
 * 用法：node docs/drawio/measure-templates.mjs [模板目录]
 * 默认目录是本机 drawio-desktop 的 submodule（需 git submodule update --init）。
 */

import { inflateRawSync } from 'node:zlib';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DEFAULT_ROOT =
  '/Users/xiangyuanmeng/Documents/Qoder/robbietilton/drawio-desktop/drawio/src/main/webapp/templates';

const root = process.argv[2] ?? DEFAULT_ROOT;

/** 不计入视觉词汇量的键：颜色与字体属于主题层，不属于「这张图长什么样」。 */
const APPEARANCE_KEYS =
  /^(fillColor|strokeColor|fontColor|gradientColor|shadowColor|swimlaneFillColor|labelBackgroundColor|fontFamily|fontSize|fontStyle)=/;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return name.endsWith('.xml') && name !== 'index.xml' ? [path] : [];
  });
}

function decode(file) {
  const xml = readFileSync(file, 'utf8');
  const match = /<diagram[^>]*>([^<]+)<\/diagram>/.exec(xml);
  if (!match) return undefined;
  try {
    return decodeURIComponent(inflateRawSync(Buffer.from(match[1], 'base64')).toString('utf8'));
  } catch {
    return undefined;
  }
}

function measure(file) {
  const model = decode(file);
  if (!model) return undefined;

  const styles = [...model.matchAll(/style="([^"]*)"/g)].map((match) => match[1]);
  const vocabulary = new Set(
    styles.map((style) =>
      style
        .split(';')
        .filter((pair) => pair && !APPEARANCE_KEYS.test(pair))
        .sort()
        .join(';'),
    ),
  );
  const colors = new Set(
    [...model.matchAll(/(?:fillColor|strokeColor|fontColor|gradientColor|swimlaneFillColor)=([#a-zA-Z0-9]+)/g)]
      .map((match) => match[1].toLowerCase())
      .filter((color) => color !== 'none'),
  );

  return {
    file: file.replace(`${root}/`, ''),
    cells: (model.match(/<mxCell /g) ?? []).length,
    vertices: (model.match(/vertex="1"/g) ?? []).length,
    edges: (model.match(/edge="1"/g) ?? []).length,
    containers: new Set([...model.matchAll(/parent="([^"]+)"/g)].map((match) => match[1])).size,
    vocabulary: vocabulary.size,
    colors: colors.size,
  };
}

const rows = walk(root).map(measure).filter((row) => row !== undefined);
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

console.log(`模板目录：${root}`);
console.log(`模板数：${rows.length}\n`);

console.log('规模（中位 / 最大）');
for (const key of ['cells', 'vertices', 'edges', 'containers', 'vocabulary', 'colors']) {
  const values = rows.map((row) => row[key]);
  console.log(`  ${key.padEnd(11)} ${String(median(values)).padStart(4)} / ${String(Math.max(...values)).padStart(4)}`);
}

const cheapest = [...rows].sort((a, b) => a.vocabulary - b.vocabulary || b.cells - a.cells);
console.log('\n视觉词汇最省（同样的原语，靠重复与层级撑起复杂度）：');
for (const row of cheapest.slice(0, 8)) {
  console.log(
    `  词汇 ${String(row.vocabulary).padStart(2)} | cell ${String(row.cells).padStart(3)} | 色 ${String(row.colors).padStart(2)} | ${row.file}`,
  );
}

const biggest = [...rows].sort((a, b) => b.cells - a.cells);
console.log('\n规模最大：');
for (const row of biggest.slice(0, 5)) {
  console.log(
    `  cell ${String(row.cells).padStart(3)} | 顶点 ${String(row.vertices).padStart(3)} | 边 ${String(row.edges).padStart(3)} | 词汇 ${String(row.vocabulary).padStart(2)} | ${row.file}`,
  );
}
