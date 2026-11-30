/** 统一的用户可见错误。带 code 便于机器解析，带 hint 给出可执行的下一步。 */
export class AppError extends Error {
  readonly code: string;
  readonly hint?: string;

  constructor(code: string, message: string, hint?: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.hint = hint;
  }

  toJSON() {
    return { ok: false, code: this.code, message: this.message, hint: this.hint };
  }
}

export const fail: (code: string, message: string, hint?: string) => never = (code, message, hint) => {
  throw new AppError(code, message, hint);
};
