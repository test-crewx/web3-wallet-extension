import { formatUnits, type PublicClient, type Transport } from 'viem';
import { type SupportedChainId } from './chains.js';
import { getPublicClient } from './provider.js';
import { ERC20_ABI } from './erc20-abi.js';
import { MemoryCache } from './cache.js';
import { findBuiltInToken, type TokenInfo } from './token-list.js';

export interface TokenMetadata {
  name: string;
  symbol: string;
  decimals: number;
  logoURI?: string;
}

export interface TokenBalance {
  raw: bigint;
  formatted: string;
  decimals: number;
  symbol: string;
}

export interface BatchBalanceResult {
  token: TokenInfo;
  balance: TokenBalance;
}

/** Native token symbols per chain. */
const NATIVE_SYMBOLS: Record<SupportedChainId, string> = {
  1: 'ETH',
  137: 'MATIC',
  42161: 'ETH',
};

/**
 * Service for reading ERC-20 token balances and metadata.
 * Includes caching and multicall batch support.
 */
export class TokenService {
  private metadataCache: MemoryCache<TokenMetadata>;
  private clientOverride?: PublicClient<Transport>;

  constructor(options?: {
    cacheTTL?: number;
    client?: PublicClient<Transport>;
  }) {
    this.metadataCache = new MemoryCache<TokenMetadata>(options?.cacheTTL ?? 5 * 60 * 1000);
    this.clientOverride = options?.client;
  }

  private getClient(chainId: SupportedChainId): PublicClient<Transport> {
    return this.clientOverride ?? getPublicClient(chainId);
  }

  /**
   * Get the native token balance (ETH, MATIC) for an address.
   */
  async getNativeBalance(
    address: `0x${string}`,
    chainId: SupportedChainId,
  ): Promise<TokenBalance> {
    const client = this.getClient(chainId);
    const raw = await client.getBalance({ address });
    return {
      raw,
      formatted: formatUnits(raw, 18),
      decimals: 18,
      symbol: NATIVE_SYMBOLS[chainId],
    };
  }

  /**
   * Get ERC-20 token balance for an address.
   */
  async getBalance(
    address: `0x${string}`,
    tokenAddress: `0x${string}`,
    chainId: SupportedChainId,
  ): Promise<TokenBalance> {
    const client = this.getClient(chainId);

    const metadata = await this.getMetadata(tokenAddress, chainId);
    const raw = await client.readContract({
      address: tokenAddress,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [address],
    });

    return {
      raw,
      formatted: formatUnits(raw, metadata.decimals),
      decimals: metadata.decimals,
      symbol: metadata.symbol,
    };
  }

  /**
   * Get token metadata (name, symbol, decimals, logoURI).
   * Results are cached in-memory with TTL.
   */
  async getMetadata(
    tokenAddress: `0x${string}`,
    chainId: SupportedChainId,
  ): Promise<TokenMetadata> {
    const cacheKey = `${chainId}:${tokenAddress.toLowerCase()}`;
    const cached = this.metadataCache.get(cacheKey);
    if (cached) return cached;

    // Check built-in token list first
    const builtIn = findBuiltInToken(tokenAddress, chainId);
    if (builtIn) {
      const metadata: TokenMetadata = {
        name: builtIn.name,
        symbol: builtIn.symbol,
        decimals: builtIn.decimals,
        logoURI: builtIn.logoURI,
      };
      this.metadataCache.set(cacheKey, metadata);
      return metadata;
    }

    // Fetch from chain via multicall
    const client = this.getClient(chainId);
    const results = await client.multicall({
      contracts: [
        { address: tokenAddress, abi: ERC20_ABI, functionName: 'name' },
        { address: tokenAddress, abi: ERC20_ABI, functionName: 'symbol' },
        { address: tokenAddress, abi: ERC20_ABI, functionName: 'decimals' },
      ],
    });

    const name = results[0].status === 'success' ? (results[0].result as string) : 'Unknown';
    const symbol = results[1].status === 'success' ? (results[1].result as string) : '???';
    const decimals = results[2].status === 'success' ? (results[2].result as number) : 18;

    const metadata: TokenMetadata = { name, symbol, decimals };
    this.metadataCache.set(cacheKey, metadata);
    return metadata;
  }

  /**
   * Batch fetch balances for multiple tokens using multicall.
   */
  async getBatchBalances(
    address: `0x${string}`,
    tokens: TokenInfo[],
    chainId: SupportedChainId,
  ): Promise<BatchBalanceResult[]> {
    if (tokens.length === 0) return [];

    const client = this.getClient(chainId);
    const contracts = tokens.map((token) => ({
      address: token.address,
      abi: ERC20_ABI,
      functionName: 'balanceOf' as const,
      args: [address] as const,
    }));

    const results = await client.multicall({ contracts });

    return tokens.map((token, i) => {
      const result = results[i];
      const raw = result.status === 'success' ? (result.result as bigint) : 0n;
      return {
        token,
        balance: {
          raw,
          formatted: formatUnits(raw, token.decimals),
          decimals: token.decimals,
          symbol: token.symbol,
        },
      };
    });
  }

  /** Clear the metadata cache. */
  clearCache(): void {
    this.metadataCache.clear();
  }
}
