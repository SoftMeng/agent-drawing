import { readFile } from 'node:fs/promises';
import type { Command } from 'commander';
import type { DiagramData } from '../../core/types.js';
import type { DiagramType } from '../../core/charts/registry.js';
import { drawFromData, drawFromText, drawToFile, assertText } from '../../core/draw.js';
import { inferDiagramType, resolveDiagramType } from '../../core/render-options.js';
import { AppError } from '../../core/errors.js';
import { addRenderOptions, parseRenderOptions, type RawRenderOptions } from '../options.js';
import { reportError, reportResult } from '../report.js';

interface RenderCommandOptions extends RawRenderOptions {
  output?: string;
  from?: string;
  provider?: string;
  model?: string;
  json?: boolean;
}

export function registerRender(program: Command): void {
  const command = program
    .command('render')
    .description('把一段描述渲染成图表图片')
    .argument('[text]', '要可视化的内容描述')
    .option('-o, --output <path>', '输出文件路径（.png 或 .svg）；缺省时把 SVG 写到标准输出')
    .option('--from <file>', '从 JSON 文件读取结构化数据，跳过 AI 抽取')
    .option('--provider <id>', 'AI provider：anthropic/google/openai-compatible')
    .option('--model <id>', '模型 ID')
    .option('--json', '以 JSON 输出结果，便于脚本消费');

  addRenderOptions(command);

  command.action(async (text: string | undefined, options: RenderCommandOptions) => {
    try {
      const parsed = parseRenderOptions(options);

      const result = options.from
        ? await renderFromFile(options.from, parsed.type, parsed)
        : await drawFromText(assertText(text ?? ''), {
            ...parsed,
            providerId: options.provider,
            modelId: options.model,
          });

      if (!options.output) {
        process.stdout.write(`${result.svg}\n`);
        return;
      }

      const written = await drawToFile(result, options.output, parsed);
      reportResult(written, Boolean(options.json));
    } catch (error) {
      reportError(error, Boolean(options.json));
      process.exitCode = 1;
    }
  });
}

async function renderFromFile(
  filePath: string,
  forcedType: DiagramType | undefined,
  options: ReturnType<typeof parseRenderOptions>,
) {
  const raw = await readFile(filePath, 'utf8');
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AppError('INVALID_JSON', `无法解析 JSON 文件：${filePath}`);
  }

  const { type, data } = splitPayload(parsed);
  const resolvedType = forcedType ?? type ?? inferDiagramType(data);
  if (!resolvedType) {
    throw new AppError(
      'UNKNOWN_TYPE',
      '无法确定图表类型。',
      '用 --type 指定，或让 JSON 中包含 "type" 字段。',
    );
  }

  return drawFromData(data, { ...options, type: resolvedType });
}

/** 同时接受 { type, data } 与裸 DiagramData 两种形态。 */
function splitPayload(parsed: unknown): { type?: DiagramType; data: DiagramData } {
  if (typeof parsed !== 'object' || parsed === null) {
    throw new AppError('INVALID_PAYLOAD', 'JSON 顶层必须是对象。');
  }

  const record = parsed as Record<string, unknown>;
  if ('data' in record && typeof record.data === 'object' && record.data !== null) {
    const type = typeof record.type === 'string' ? resolveDiagramType(record.type) : undefined;
    return { type, data: record.data as DiagramData };
  }

  return { data: record as unknown as DiagramData };
}
