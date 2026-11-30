import { generateText, NoObjectGeneratedError, Output } from 'ai';
import type { z } from 'zod';
import type { LanguageModel } from 'ai';
import type { DiagramData } from '../types.js';
import { CHART_CATALOG, type DiagramType } from '../charts/registry.js';
import { DATA_SHAPE_LABEL } from '../charts/definition.js';
import { inferDiagramType, resolveDiagramType } from '../render-options.js';
import { LAYOUT_VOCABULARY } from '../layout/vocabulary.js';
import { diagramSchema } from './schema.js';
import { resolveModel, resolveProvider } from './registry.js';
import { AppError } from '../errors.js';

const TYPE_TABLE = CHART_CATALOG.map(
  (entry) =>
    `| ${entry.type} | ${entry.name} | ${DATA_SHAPE_LABEL[entry.dataShape]} | ${entry.use} | ${entry.fields} |`,
).join('\n');

const LAYOUT_TABLE = LAYOUT_VOCABULARY.map(
  (entry) => `| ${entry.key} | ${entry.values} | ${entry.hint} |`,
).join('\n');

export const SYSTEM_PROMPT = `你是一名信息图表设计师，负责把用户输入转成结构化的图表数据。

## 图表类型选择
| type | 名称 | 数据形态 | 适用场景 | 数据字段 |
| --- | --- | --- | --- | --- |
${TYPE_TABLE}

## 布局意图
layout 用语义档位表达排版决策，不要输出任何像素坐标。
| 字段 | 取值 | 何时使用 |
| --- | --- | --- |
${LAYOUT_TABLE}

## 输出格式
严格输出下面这个 JSON 对象，不要包裹 markdown 代码块，不要任何解释文字：

{
  "type": "Process",
  "title": "图表标题",
  "items": [
    { "id": "i1", "label": "条目一", "description": "补充说明" }
  ],
  "tableData": { "headers": [], "rows": [] },
  "graphData": { "nodes": [], "edges": [] },
  "archData": { "zones": [], "bands": [], "edges": [] },
  "layout": { "density": "balanced" }
}

- type 必须是上面表格里的某一个值。
- title 总是要给出；数据形态是「条目列表」的用 items；是「表格」的给 tableData；是「图结构」的给 graphData；是「分区架构」的给 archData。
- Architecture 类型：zones 是并列分区（从左到右），每个 zone 内用 groups 划分能力块，group 内是条目 items；底部通栏放 bands；条目之间的调用关系放 edges；分区里分组多于三个时给 columns=2 让它们排成两列；纵向清单式分组给 columns=1；每个条目尽量给一个贴切的 icon（lucide 小写连字符名，如 database / server / brain / user / search / cloud）。
- items 通常 3 到 8 条。
- layout 可省略；默认排版合适时不要输出它。

## 内容规则
1. title 不超过 20 个字，使用用户提问所用的语言。
2. label 是条目主标题，2 到 12 个字，避免整句照抄。
3. description 是可选补充说明，不超过 20 个字；没有必要时省略。
4. 只使用用户明确给出的数字。Bar 类型缺少数值时省略 value，绝不编造数字。
5. Universal 类型中 edges 的 from 与 to 必须对应 nodes 中已存在的 id；决策点节点 type 用 decision，起点用 start，终点用 end。
6. Table 类型的 rows 每行列数必须与 headers 列数完全一致。
7. 只有默认排版明显不合适时才给 layout：条目多于 7 个给 density=compact；有明确主干方向时给 direction；用户点名要突出的条目给 emphasis。
8. emphasis 的 id 必须来自 items[].id（Universal 用 graphData.nodes[].id），最多 3 个。
9. OrgChart / Treemap / Sunburst 类型：items 用 parentId 组成层级（parentId 指向另一条目的 id），控制在 2 到 3 层；Treemap 与 Sunburst 需要给 value 表示权重。
10. 不要为每个条目都写 nodeSizes，只在个别条目需要明显更大或更小时写。`;

const REPAIR_PROMPT = `你是一个 JSON 修正器。用户给了一段本应符合指定结构的输出，但它没有通过校验。
请只输出修正后的 JSON 对象本身：不要 markdown 代码块，不要解释，不要额外字段。保持原有内容与语义，只修正结构问题。
type 字段必须保留且取自类型表；其余字段按类型表的数据字段补齐。`;

export interface ExtractOptions {
  providerId?: string;
  modelId?: string;
  /** 强制图表类型；给定后模型不再自行选择 */
  type?: DiagramType;
  signal?: AbortSignal;
}

export interface ExtractResult {
  type: DiagramType;
  data: DiagramData;
  provider: string;
  model: string;
}

export async function extractDiagram(input: string, options: ExtractOptions = {}): Promise<ExtractResult> {
  const provider = resolveProvider(options.providerId);
  const modelId = resolveModel(provider, options.modelId);
  const model = provider.createModel(modelId);

  const prompt = options.type
    ? `${input}\n\n（本次必须使用 ${options.type} 类型的图表。）`
    : input;

  const payload = await requestStructured(model, prompt, options.signal);

  const type = options.type ?? (payload.type as DiagramType);

  return {
    type,
    provider: provider.id,
    model: modelId,
    data: {
      title: payload.title ?? 'Untitled',
      items: (payload.items ?? []).map((item) => ({
        ...item,
        id: item.id ?? '',
        label: item.label,
        value: toNumber(item.value),
      })),
      tableData: payload.tableData,
      graphData: payload.graphData,
      archData: payload.archData
        ? {
            zones: payload.archData.zones,
            bands: payload.archData.bands ?? [],
            edges: payload.archData.edges ?? [],
          }
        : undefined,
      layout: payload.layout,
    },
  };
}

/**
 * 结构化抽取。
 * 首选 provider 原生的结构化输出；校验失败时追加一轮「让模型自己修正 JSON」的兜底，
 * 兼容结构化输出遵循度较弱的模型与代理端点。
 */
async function requestStructured(
  model: LanguageModel,
  prompt: string,
  signal?: AbortSignal,
): Promise<z.infer<typeof diagramSchema>> {
  try {
    const result = await generateText({
      model,
      system: SYSTEM_PROMPT,
      prompt,
      output: Output.object({ schema: diagramSchema }),
      abortSignal: signal,
    });
    return result.output;
  } catch (error) {
    if (!(error instanceof NoObjectGeneratedError)) {
      throw wrapError(error);
    }

    const repaired = await repairJson(model, prompt, error, signal);
    const rawType = (repaired as { type?: unknown }).type;
    if (typeof rawType === 'string' && !resolveDiagramType(rawType)) {
      throw new AppError(
        'AI_SCHEMA_MISMATCH',
        `AI 给出的图表类型无法识别：${rawType}`,
        '让它按类型表给出类型名，或用 --type 手动指定。',
      );
    }
    const parsed = diagramSchema.safeParse(normalizeTypeField(repaired));
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const where = issue?.path.length ? `（字段 ${issue.path.join('.')}）` : '';
      throw new AppError(
        'AI_SCHEMA_MISMATCH',
        `AI 输出不符合图表数据结构${where}：${issue?.message ?? '未知错误'}`,
        '换一种描述，或用 --provider / --model 换用结构化输出能力更强的模型。',
      );
    }
    return parsed.data;
  }
}

async function repairJson(
  model: LanguageModel,
  prompt: string,
  original: NoObjectGeneratedError,
  signal?: AbortSignal,
): Promise<unknown> {
  const reason =
    original.cause instanceof Error ? original.cause.message : '输出未能通过结构校验';
  const result = await generateText({
    model,
    system: REPAIR_PROMPT,
    prompt: `原始需求：\n${prompt}\n\n上次输出：\n${original.text}\n\n失败原因：\n${reason}`,
    abortSignal: signal,
  });

  const parsed = parseJsonLoose(result.text);
  if (parsed === undefined) {
    throw new AppError('AI_REPAIR_FAILED', 'AI 修正输出后仍不是合法 JSON。', '换用其他模型重试。');
  }
  return parsed;
}

/**
 * 把模型给出的类型名规整成规范名（模型可能回中文名或别名）。
 * 规整不出来就原样交给 schema 报错，不静默改写其他字段。
 */
function normalizeTypeField(payload: unknown): unknown {
  if (typeof payload !== 'object' || payload === null) return payload;
  const record = payload as Record<string, unknown>;
  if (typeof record.type === 'string') {
    const resolved = resolveDiagramType(record.type);
    return resolved ? { ...record, type: resolved } : payload;
  }
  // 类型字段缺失时按数据形态反推，别让一次结构小失误毁掉整轮抽取
  const inferred = inferDiagramType(record as Parameters<typeof inferDiagramType>[0]);
  return inferred ? { ...record, type: inferred } : payload;
}

/** 从可能带 markdown 包裹或前后缀说明的文本里抠出 JSON。 */
export function parseJsonLoose(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced?.[1] ?? text;
  const start = candidate.search(/[[{]/);
  if (start < 0) return undefined;

  const opening = candidate[start];
  const closing = opening === '{' ? '}' : ']';
  const end = candidate.lastIndexOf(closing);
  if (end <= start) return undefined;

  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return undefined;
  }
}

function toNumber(value: number | string | undefined): number | undefined {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function wrapError(error: unknown): AppError {
  const message = error instanceof Error ? error.message : String(error);
  return new AppError(
    'AI_REQUEST_FAILED',
    `AI 结构化抽取失败：${message}`,
    '检查网络与 API key，或用 --provider / --model 切换模型重试。',
  );
}
