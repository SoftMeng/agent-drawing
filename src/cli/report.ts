import type { DrawResult } from '../core/draw.js';
import type { DiagramData } from '../core/types.js';

export interface JsonReport {
  ok: true;
  type: string;
  title: string;
  provider?: string;
  model?: string;
  data?: DiagramData;
  files: { path: string; format: string; bytes: number }[];
}

export interface JsonErrorReport {
  ok: false;
  code: string;
  message: string;
  hint?: string;
}

/** --json 时输出机器可读结果；否则输出人可读的一行摘要。 */
export function reportResult(result: DrawResult, json: boolean): void {
  if (json) {
    const payload: JsonReport = {
      ok: true,
      type: result.type,
      title: result.title,
      provider: result.provider,
      model: result.model,
      data: result.data,
      files: result.files.map((file) => ({
        path: file.path,
        format: file.format,
        bytes: file.bytes,
      })),
    };
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    return;
  }

  const lines = [`✓ ${result.type} · ${result.title}`];
  if (result.provider) lines.push(`  模型  ${result.provider}/${result.model}`);
  for (const file of result.files) {
    lines.push(`  输出  ${file.path}  (${file.format}, ${formatBytes(file.bytes)})`);
  }
  process.stdout.write(`${lines.join('\n')}\n`);
}

export function reportError(error: unknown, json: boolean): void {
  const code = error instanceof Error && 'code' in error ? String((error as { code: unknown }).code) : 'ERROR';
  const message = error instanceof Error ? error.message : String(error);
  const hint = error instanceof Error && 'hint' in error ? (error as { hint?: string }).hint : undefined;

  if (json) {
    const payload: JsonErrorReport = { ok: false, code, message, hint };
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    return;
  }

  process.stderr.write(`✗ ${message}\n`);
  if (hint) process.stderr.write(`  → ${hint}\n`);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
