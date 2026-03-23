import { mainnet, polygon, arbitrum } from 'viem/chains';
import type { Chain } from 'viem/chains';

export type SupportedChainId = 1 | 137 | 42161;

export const SUPPORTED_CHAINS: Record<SupportedChainId, Chain> = {
  1: mainnet,
  137: polygon,
  42161: arbitrum,
};

export function getChain(chainId: SupportedChainId): Chain {
  const chain = SUPPORTED_CHAINS[chainId];
  if (!chain) {
    throw new Error(`Unsupported chain: ${chainId}`);
  }
  return chain;
}
