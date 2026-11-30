import { describe, expect, it } from 'vitest';
import { openAiApiKey, openAiBaseUrl, openAiDefaultModel } from '../../src/core/ai/openai.js';

describe('OpenAI 兼容 provider 的环境变量解析', () => {
  it('密钥：MY_OPENAI_API_KEY 优先，标准变量名兜底', () => {
    expect(openAiApiKey({ MY_OPENAI_API_KEY: 'proxy', OPENAI_API_KEY: 'std' })).toBe('proxy');
    expect(openAiApiKey({ OPENAI_API_KEY: 'std' })).toBe('std');
    expect(openAiApiKey({})).toBe('');
  });

  it('端点：MY_OPENAI_PROXY_URL 优先；裸主机补 /v1，带路径的端点原样使用', () => {
    expect(openAiBaseUrl({ MY_OPENAI_PROXY_URL: 'https://a.dev/v1', OPENAI_BASE_URL: 'https://b.dev/v1' })).toBe(
      'https://a.dev/v1',
    );
    expect(openAiBaseUrl({ MY_OPENAI_PROXY_URL: 'https://a.dev' })).toBe('https://a.dev/v1');
    expect(openAiBaseUrl({ MY_OPENAI_PROXY_URL: 'https://a.dev/' })).toBe('https://a.dev/v1');
    expect(openAiBaseUrl({ OPENAI_BASE_URL: 'https://open.bigmodel.cn/api/paas/v4' })).toBe(
      'https://open.bigmodel.cn/api/paas/v4',
    );
    expect(openAiBaseUrl({})).toBe('https://api.openai.com/v1');
  });

  it('默认模型：MY_OPENAI_MODEL_NAME 优先，缺省 gpt-4o-mini', () => {
    expect(openAiDefaultModel({ MY_OPENAI_MODEL_NAME: 'MiniMax-M3' })).toBe('MiniMax-M3');
    expect(openAiDefaultModel({})).toBe('gpt-4o-mini');
  });
});
