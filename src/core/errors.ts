/**
 * 错误分类：问题出在哪一层。
 * code 回答「什么原因」，kind 回答「哪一层」——两者正交。
 */
export type ErrorKind = 'data' | 'layout';

/** 错误码 → 分类。新增错误码必须在这里登记，否则会被当成数据问题。 */
export const ERROR_KINDS: Record<string, ErrorKind> = {
  // 数据侧：数据本身不可用，或取数据的准备没就绪
  EMPTY_DATA: 'data',
  EMPTY_INPUT: 'data',
  INVALID_JSON: 'data',
  INVALID_PAYLOAD: 'data',
  UNKNOWN_TYPE: 'data',
  AI_SCHEMA_MISMATCH: 'data',
  AI_REPAIR_FAILED: 'data',
  AI_REQUEST_FAILED: 'data',
  UNKNOWN_PROVIDER: 'data',
  MISSING_CREDENTIALS: 'data',
  NO_PROVIDER: 'data',
  NO_EMBEDDED_DATA: 'data',
  MISSING_FONT_SUBSET: 'data',
  // 排版侧：几何算不出来
  INVALID_HIERARCHY: 'layout',
  LAYOUT_ENGINE_UNAVAILABLE: 'layout',
  UNKNOWN_LAYOUT_ENGINE: 'layout',
};

/** 分类的用户可见标签。 */
export const ERROR_KIND_LABELS: Record<ErrorKind, string> = {
  data: '数据不可用',
  layout: '排版失败',
};

/** 统一的用户可见错误。带 code 便于机器解析，带 hint 给出可执行的下一步。 */
export class AppError extends Error {
  readonly code: string;
  readonly kind: ErrorKind;
  readonly hint?: string;

  constructor(code: string, message: string, hint?: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.kind = ERROR_KINDS[code] ?? 'data';
    this.hint = hint;
  }

  toJSON() {
    return { ok: false, code: this.code, kind: this.kind, message: this.message, hint: this.hint };
  }
}

export const fail: (code: string, message: string, hint?: string) => never = (code, message, hint) => {
  throw new AppError(code, message, hint);
};

/** 错误的分类标签；不是 AppError 时没有标签。 */
export function errorKindLabel(error: unknown): string | undefined {
  return error instanceof AppError ? ERROR_KIND_LABELS[error.kind] : undefined;
}
