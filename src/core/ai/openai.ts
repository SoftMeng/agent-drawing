import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { ProviderSpec } from './provider.js';

const API_KEY_ENV = 'OPENAI_API_KEY';
const BASE_URL_ENV = 'OPENAI_BASE_URL';

/**
 * 一套适配覆盖所有 OpenAI 兼容端点：
 * OpenAI / 智谱 GLM / DeepSeek / 阿里 Qwen / 月之暗面 Kimi / SiliconFlow …
 * 通过 OPENAI_BASE_URL 切换。
 */
export const openaiCompatibleProvider: ProviderSpec = {
  id: 'openai-compatible',
  name: 'OpenAI 兼容（OpenAI / GLM / DeepSeek / Qwen / Kimi）',
  envKeys: [API_KEY_ENV, BASE_URL_ENV],
  defaultModel: 'gpt-4o-mini',
  models: ['gpt-4o-mini', 'gpt-4o', 'glm-4-flash', 'glm-4.6', 'deepseek-chat', 'qwen-plus'],
  createModel(modelId) {
    const provider = createOpenAICompatible({
      name: 'openai-compatible',
      baseURL: process.env[BASE_URL_ENV] ?? 'https://api.openai.com/v1',
      apiKey: process.env[API_KEY_ENV] ?? '',
    });
    return provider(modelId);
  },
};
