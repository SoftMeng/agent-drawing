import { createAnthropic } from '@ai-sdk/anthropic';
import type { ProviderSpec } from './provider.js';

const API_KEY_ENV = 'ANTHROPIC_API_KEY';
const BASE_URL_ENV = 'ANTHROPIC_BASE_URL';
const MY_API_KEY_ENV = 'MY_ANTHROPIC_API_KEY';
const MY_BASE_URL_ENV = 'MY_ANTHROPIC_PROXY_URL';

/** 密钥：代理配置优先，标准变量名兜底。 */
export function anthropicApiKey(env: NodeJS.ProcessEnv = process.env): string {
  return env[MY_API_KEY_ENV] ?? env[API_KEY_ENV] ?? '';
}

/** 端点：代理配置优先；裸主机补 `/v1`，已带路径的端点原样使用。 */
export function anthropicBaseUrl(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const raw = env[MY_BASE_URL_ENV] ?? env[BASE_URL_ENV];
  if (!raw) return undefined;
  return /^https?:\/\/[^/]+\/?$/.test(raw) ? `${raw.replace(/\/$/, '')}/v1` : raw;
}

export const anthropicProvider: ProviderSpec = {
  id: 'anthropic',
  name: 'Anthropic Claude',
  envKeys: [MY_API_KEY_ENV, API_KEY_ENV],
  defaultModel: 'claude-sonnet-5',
  models: ['claude-sonnet-5', 'claude-opus-5', 'claude-haiku-4-5-20251001'],
  createModel(modelId) {
    const anthropic = createAnthropic({
      apiKey: anthropicApiKey(),
      baseURL: anthropicBaseUrl(),
    });
    return anthropic(modelId);
  },
};
