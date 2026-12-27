import type { AIProviderId, WebsiteAIProvider } from '../types';

const registry = new Map<AIProviderId, WebsiteAIProvider>();

export function registerAIProvider(provider: WebsiteAIProvider): void {
  registry.set(provider.id, provider);
}

export function getAIProvider(id: AIProviderId): WebsiteAIProvider | undefined {
  return registry.get(id);
}

export function listRegisteredAIProviders(): AIProviderId[] {
  return Array.from(registry.keys());
}
