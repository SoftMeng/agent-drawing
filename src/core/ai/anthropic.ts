import { createAnthropic } from '@ai-sdk/anthropic';
import type { ProviderSpec } from './provider.js';

const API_KEY_ENV = 'ANTHROPIC_API_KEY';
const BASE_URL_ENV = 'ANTHROPIC_BASE_URL';

export const anthropicProvider: ProviderSpec = {
  id: 'anthropic',
  name: 'Anthropic Claude',
  envKeys: [API_KEY_ENV],
  defaultModel: 'claude-sonnet-5',
  models: ['claude-sonnet-5', 'claude-opus-5', 'claude-haiku-4-5-20251001'],
  createModel(modelId) {
    const anthropic = createAnthropic({
      apiKey: process.env[API_KEY_ENV],
      baseURL: process.env[BASE_URL_ENV],
    });
    return anthropic(modelId);
  },
};
