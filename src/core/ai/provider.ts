import type { LanguageModel } from 'ai';

export interface ProviderSpec {
  id: string;
  name: string;
  /** 凭据来源：其中任一环境变量存在即视为已配置 */
  envKeys: string[];
  defaultModel: string;
  /** 该 provider 支持的候选模型，便于 --model 校验与提示 */
  models: string[];
  createModel(modelId: string): LanguageModel;
}

export interface ProviderStatus {
  id: string;
  name: string;
  configured: boolean;
  missingEnv: string[];
  defaultModel: string;
  models: string[];
}
