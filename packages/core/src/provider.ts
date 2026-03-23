import { createPublicClient, http, type PublicClient, type Transport } from 'viem';
import { type SupportedChainId, getChain } from './chains.js';

const clientCache = new Map<SupportedChainId, PublicClient<Transport>>();

/**
 * Get or create a public client for a given chain.
 * Uses default public RPC endpoints. In production, replace with private RPC URLs.
 */
export function getPublicClient(chainId: SupportedChainId): PublicClient<Transport> {
  const cached = clientCache.get(chainId);
  if (cached) return cached;

  const chain = getChain(chainId);
  const client = createPublicClient({
    chain,
    transport: http(),
  }) as PublicClient<Transport>;

  clientCache.set(chainId, client);
  return client;
}

/** Clear client cache (useful for testing). */
export function clearClientCache(): void {
  clientCache.clear();
}
