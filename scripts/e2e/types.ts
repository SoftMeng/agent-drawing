export type ScenarioStatus = 'pass' | 'fail' | 'skip';

/** 失败归因：产品缺陷 / 模型能力不足 / 环境问题 */
export type FailureKind = 'product' | 'model' | 'environment';

export interface Check {
  name: string;
  ok: boolean;
  detail?: string;
  /** 该项失败时的归因；缺省沿用场景级归因 */
  kind?: FailureKind;
}

export interface ScenarioOutcome {
  id: string;
  category: string;
  name: string;
  status: ScenarioStatus;
  kind?: FailureKind;
  durationMs: number;
  checks: Check[];
  /** 相对本轮目录的产物路径 */
  artifacts: string[];
  /** 相对本轮目录的日志路径 */
  logs: string[];
  error?: string;
  note?: string;
}

export interface ScenarioResult {
  checks: Check[];
  artifacts?: string[];
  logs?: string[];
  note?: string;
  kind?: FailureKind;
}

export interface Scenario {
  id: string;
  category: string;
  name: string;
  /** 非空时跳过该场景，并记录原因 */
  skipReason?: string;
  run(ctx: RunContext): Promise<ScenarioResult>;
}

export interface CliResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export interface CliOptions {
  /** 覆盖环境变量；值为 undefined 表示删除该变量 */
  env?: Record<string, string | undefined>;
  stdin?: string;
}

export interface RunContext {
  /** 本轮产物根目录（绝对路径） */
  roundDir: string;
  /** 被测 CLI 入口（绝对路径） */
  cliEntry: string;
  runCli(args: string[], options?: CliOptions): Promise<CliResult>;
  /** 写入产物，返回相对本轮目录的路径 */
  writeArtifact(category: string, name: string, data: Buffer | string): Promise<string>;
  writeLog(id: string, content: string): Promise<string>;
  /** 写入输入数据文件，返回绝对路径 */
  writeFixture(name: string, data: unknown): Promise<string>;
}

export interface RoundReport {
  round: string;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  cliEntry: string;
  summary: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    byCategory: Record<string, { total: number; passed: number; failed: number; skipped: number }>;
  };
  scenarios: ScenarioOutcome[];
}
