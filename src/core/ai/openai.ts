import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { ProviderSpec } from './provider.js';

const API_KEY_ENV = 'OPENAI_API_KEY';
const BASE_URL_ENV = 'OPENAI_BASE_URL';
const MY_API_KEY_ENV = 'MY_OPENAI_API_KEY';
const MY_BASE_URL_ENV = 'MY_OPENAI_PROXY_URL';
const MY_MODEL_ENV = 'MY_OPENAI_MODEL_NAME';

type Env = Record<string, string | undefined>;

/** 密钥：代理配置优先，标准变量名兜底。 */
export function openAiApiKey(env: Env = process.env): string {
  return env[MY_API_KEY_ENV] ?? env[API_KEY_ENV] ?? '';
}

/** 端点：代理配置优先；裸主机补 `/v1`，已带路径的端点原样使用。 */
export function openAiBaseUrl(env: Env = process.env): string {
  const raw = env[MY_BASE_URL_ENV] ?? env[BASE_URL_ENV];
  if (!raw) return 'https://api.openai.com/v1';
  return /^https?:\/\/[^/]+\/?$/.test(raw) ? `${raw.replace(/\/$/, '')}/v1` : raw;
}

/** 默认模型：代理配置优先，标准兜底。 */
export function openAiDefaultModel(env: Env = process.env): string {
  return env[MY_MODEL_ENV] ?? 'gpt-4o-mini';
}

/**
 * 一套适配覆盖所有 OpenAI 兼容端点：
 * OpenAI / 智谱 GLM / DeepSeek / 阿里 Qwen / 月之暗面 Kimi / SiliconFlow …
 * 端点、密钥与模型都来自环境变量。
 */
export const openaiCompatibleProvider: ProviderSpec = {
  id: 'openai-compatible',
  name: 'OpenAI 兼容（OpenAI / GLM / DeepSeek / Qwen / Kimi）',
  envKeys: [MY_API_KEY_ENV, API_KEY_ENV],
  get defaultModel(): string {
    return openAiDefaultModel();
  },
  models: ['gpt-4o-mini', 'gpt-4o', 'glm-4-flash', 'glm-4.6', 'deepseek-chat', 'qwen-plus'],
  createModel(modelId) {
    const provider = createOpenAICompatible({
      name: 'openai-compatible',
      baseURL: openAiBaseUrl(),
      apiKey: openAiApiKey(),
    });
    return provider(modelId);
  },
};
