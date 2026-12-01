import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Command } from 'commander';
import { readEmbeddedData } from '../../core/export/embedded.js';
import { AppError } from '../../core/errors.js';
import { reportError } from '../report.js';

/** 从内嵌了数据的 PNG 里取回结构化图表数据。 */
export function registerExtract(program: Command): void {
  program
    .command('extract')
    .description('从 PNG 里取回内嵌的结构化图表数据（图即源文件）')
    .argument('<image>', '带内嵌数据的 PNG 路径')
    .option('-o, --output <path>', '输出 JSON 文件路径；缺省时写到标准输出')
    .action(async (image: string, options: { output?: string }) => {
      try {
        const payload = readEmbeddedData(await readFile(resolve(image)));
        if (!payload) {
          throw new AppError(
            'NO_EMBEDDED_DATA',
            `图片里没有内嵌数据：${image}`,
            '用 render --embed-data 生成的 PNG 才带数据。',
          );
        }

        const json = `${JSON.stringify(payload, null, 2)}\n`;
        if (!options.output) {
          process.stdout.write(json);
          return;
        }
        const target = resolve(options.output);
        await writeFile(target, json, 'utf8');
        process.stdout.write(`✓ 已取回 ${payload.type} · ${payload.data.title}\n  输出  ${target}\n`);
      } catch (error) {
        reportError(error, false);
        process.exitCode = 1;
      }
    });
}
