import { readFile, writeFile } from 'node:fs/promises';
import { BASELINE_FILE, fingerprintTypes } from './baseline-fingerprint.js';

/**
 * 按类型增量刷新像素基线：视觉改动波次收尾用，避免整轮重渲染。
 * 用法：npx tsx scripts/baseline-patch.ts <Type...>
 */
const [first = '', ...rest] = process.argv.slice(2);
const explicitFile = first.endsWith('.json');
const target = explicitFile ? first : BASELINE_FILE;
const types = (explicitFile ? rest : [first, ...rest]).filter((arg) => arg !== '');

if (types.length === 0) {
  console.log('用法：tsx scripts/baseline-patch.ts [file] <Type...>');
  process.exitCode = 2;
} else {
  const base = JSON.parse(await readFile(target, 'utf8')) as Record<string, string>;
  const hashes = await fingerprintTypes(types);
  const missing = Object.keys(hashes).filter((key) => !(key in base));
  if (missing.length > 0) {
    console.log(`基线缺少这些键，请先跑整轮 --write：${missing.slice(0, 5).join(', ')}`);
    process.exitCode = 1;
  } else {
    Object.assign(base, hashes);
    await writeFile(target, `${JSON.stringify(base, null, 2)}\n`);
    console.log(`已增量刷新 ${types.length} 个类型，共 ${Object.keys(hashes).length} 项指纹`);
  }
}
