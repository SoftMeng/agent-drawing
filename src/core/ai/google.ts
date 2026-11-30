import { createGoogleGenerativeAI } from '@ai-sdk/google';
import type { ProviderSpec } from './provider.js';

const API_KEY_ENV = 'GOOGLE_GENERATIVE_AI_API_KEY';

export const googleProvider: ProviderSpec = {
  id: 'google',
  name: 'Google Gemini',
  envKeys: [API_KEY_ENV],
  defaultModel: 'gemini-2.5-flash',
  models: ['gemini-2.5-flash', 'gemini-2.5-pro'],
  createModel(modelId) {
    const google = createGoogleGenerativeAI({ apiKey: process.env[API_KEY_ENV] });
    return google(modelId);
  },
};
