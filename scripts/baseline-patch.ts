import { readFile, writeFile } from 'node:fs/promises';
import { BASELINE_FILE, fingerprintTypes } from './baseline-fingerprint.js';

/**
 * 按类型增量刷新像素基线：视觉改动波次收尾用，避免整轮重渲染。
 * 用法：npx tsx scripts/baseline-patch.ts [--add] <Type...>
 * --add 允许写入基线里还没有的新类型键（新类型落库用）；缺省仍拒绝未知键，防手滑。
 */
const args = process.argv.slice(2);
const addNew = args.includes('--add');
const positional = args.filter((arg) => arg !== '--add');
const [first = '', ...rest] = positional;
const explicitFile = first.endsWith('.json');
const target = explicitFile ? first : BASELINE_FILE;
const types = (explicitFile ? rest : [first, ...rest]).filter((arg) => arg !== '');

if (types.length === 0) {
  console.log('用法：tsx scripts/baseline-patch.ts [--add] [file] <Type...>');
  process.exitCode = 2;
} else {
  const base = JSON.parse(await readFile(target, 'utf8')) as Record<string, string>;
  const hashes = await fingerprintTypes(types);
  const missing = Object.keys(hashes).filter((key) => !(key in base));
  if (missing.length > 0 && !addNew) {
    console.log(`基线缺少这些键（新类型加 --add 放行）：${missing.slice(0, 5).join(', ')}`);
    process.exitCode = 1;
  } else {
    Object.assign(base, hashes);
    await writeFile(target, `${JSON.stringify(base, null, 2)}\n`);
    const added = missing.length > 0 ? `，新增 ${missing.length} 项` : '';
    console.log(`已增量刷新 ${types.length} 个类型，共 ${Object.keys(hashes).length} 项指纹${added}`);
  }
}
