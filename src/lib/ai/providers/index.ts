import type { AIProviderId, WebsiteAIProvider } from '../types';
import { GeminiWebsiteProvider } from './gemini';

const registry = new Map<AIProviderId, WebsiteAIProvider>();

export function registerAIProvider(provider: WebsiteAIProvider): void {
  registry.set(provider.id, provider);
}

export function getAIProvider(id: AIProviderId): WebsiteAIProvider | undefined {
  if (id === 'gemini' && !registry.has('gemini')) {
    registry.set('gemini', new GeminiWebsiteProvider());
  }
  return registry.get(id);
}

export function getGeminiProvider(): WebsiteAIProvider {
  const existing = registry.get('gemini');
  if (existing) return existing;
  const provider = new GeminiWebsiteProvider();
  registry.set('gemini', provider);
  return provider;
}

export function listRegisteredAIProviders(): AIProviderId[] {
  return Array.from(registry.keys());
}
