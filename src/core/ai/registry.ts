import type { ProviderSpec, ProviderStatus } from './provider.js';
import { AppError } from '../errors.js';
import { anthropicProvider } from './anthropic.js';
import { googleProvider } from './google.js';
import { openaiCompatibleProvider } from './openai.js';

export const PROVIDERS: ProviderSpec[] = [openaiCompatibleProvider, anthropicProvider, googleProvider];

export const PROVIDER_ENV = 'AGENT_DRAW_PROVIDER';
export const MODEL_ENV = 'AGENT_DRAW_MODEL';

export function findProvider(id: string): ProviderSpec | undefined {
  return PROVIDERS.find((provider) => provider.id === id.toLowerCase());
}

/** 凭据就绪的 provider 才算可用：envKeys 中任一变量存在即可。 */
export function isConfigured(provider: ProviderSpec): boolean {
  return provider.envKeys.some((key) => Boolean(process.env[key]));
}

export function missingEnv(provider: ProviderSpec): string[] {
  return provider.envKeys.filter((key) => !process.env[key]);
}

/**
 * 解析目标 provider。
 * 优先级：显式参数 > AGENT_DRAW_PROVIDER > 首个凭据就绪的 provider。
 * 顺序即默认优先级：OpenAI 兼容端点（MY_OPENAI_*）> Anthropic > Google。
 */
export function resolveProvider(id?: string): ProviderSpec {
  const explicit = id ?? process.env[PROVIDER_ENV];
  if (explicit) {
    const found = findProvider(explicit);
    if (!found) {
      throw new AppError(
        'UNKNOWN_PROVIDER',
        `未知的 provider：${explicit}。可选：${PROVIDERS.map((p) => p.id).join(', ')}`,
      );
    }
    if (!isConfigured(found)) {
      throw new AppError(
        'MISSING_CREDENTIALS',
        `provider ${found.id} 缺少必要的环境变量：${missingEnv(found).join(' 或 ')}`,
      );
    }
    return found;
  }

  const ready = PROVIDERS.find((provider) => isConfigured(provider));
  if (ready) return ready;

  throw new AppError(
    'NO_PROVIDER',
    `未找到可用的 AI provider。请设置以下任一环境变量：\n${PROVIDERS.map(
      (provider) => `  ${provider.envKeys.join(' 或 ')}  →  ${provider.name}`,
    ).join('\n')}`,
  );
}

export function providerStatus(): ProviderStatus[] {
  return PROVIDERS.map((provider) => ({
    id: provider.id,
    name: provider.name,
    configured: isConfigured(provider),
    missingEnv: missingEnv(provider),
    defaultModel: provider.defaultModel,
    models: provider.models,
  }));
}

export function resolveModel(provider: ProviderSpec, modelId?: string): string {
  return modelId ?? process.env[MODEL_ENV] ?? provider.defaultModel;
}
