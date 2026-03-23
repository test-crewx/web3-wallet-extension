import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TokenService } from '../token-service';
import type { TokenInfo } from '../token-list';

// Create a mock public client
function createMockClient() {
  return {
    getBalance: vi.fn(),
    readContract: vi.fn(),
    multicall: vi.fn(),
  } as any;
}

const MOCK_ADDRESS = '0x1234567890abcdef1234567890abcdef12345678' as `0x${string}`;
const USDC_ADDRESS = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' as `0x${string}`;
const UNKNOWN_TOKEN = '0x0000000000000000000000000000000000000042' as `0x${string}`;

describe('TokenService', () => {
  let mockClient: ReturnType<typeof createMockClient>;
  let service: TokenService;

  beforeEach(() => {
    mockClient = createMockClient();
    service = new TokenService({ client: mockClient });
  });

  describe('getNativeBalance', () => {
    it('returns formatted ETH balance', async () => {
      mockClient.getBalance.mockResolvedValue(1000000000000000000n); // 1 ETH

      const result = await service.getNativeBalance(MOCK_ADDRESS, 1);

      expect(result.raw).toBe(1000000000000000000n);
      expect(result.formatted).toBe('1');
      expect(result.decimals).toBe(18);
      expect(result.symbol).toBe('ETH');
      expect(mockClient.getBalance).toHaveBeenCalledWith({ address: MOCK_ADDRESS });
    });

    it('returns MATIC symbol for Polygon', async () => {
      mockClient.getBalance.mockResolvedValue(2500000000000000000n); // 2.5 MATIC

      const result = await service.getNativeBalance(MOCK_ADDRESS, 137);

      expect(result.symbol).toBe('MATIC');
      expect(result.formatted).toBe('2.5');
    });

    it('returns ETH symbol for Arbitrum', async () => {
      mockClient.getBalance.mockResolvedValue(0n);

      const result = await service.getNativeBalance(MOCK_ADDRESS, 42161);

      expect(result.symbol).toBe('ETH');
      expect(result.formatted).toBe('0');
    });
  });

  describe('getBalance', () => {
    it('returns formatted ERC-20 balance for built-in token', async () => {
      // USDC is a built-in token, so getMetadata won't need multicall for metadata
      mockClient.readContract.mockResolvedValue(1000000n); // 1 USDC (6 decimals)

      const result = await service.getBalance(MOCK_ADDRESS, USDC_ADDRESS, 1);

      expect(result.raw).toBe(1000000n);
      expect(result.formatted).toBe('1');
      expect(result.decimals).toBe(6);
      expect(result.symbol).toBe('USDC');
    });

    it('fetches metadata from chain for unknown tokens', async () => {
      // First call: multicall for metadata
      mockClient.multicall.mockResolvedValue([
        { status: 'success', result: 'My Token' },
        { status: 'success', result: 'MTK' },
        { status: 'success', result: 8 },
      ]);
      // Second call: readContract for balanceOf
      mockClient.readContract.mockResolvedValue(50000000n); // 0.5 MTK (8 decimals)

      const result = await service.getBalance(MOCK_ADDRESS, UNKNOWN_TOKEN, 1);

      expect(result.symbol).toBe('MTK');
      expect(result.decimals).toBe(8);
      expect(result.formatted).toBe('0.5');
    });
  });

  describe('getMetadata', () => {
    it('returns metadata from built-in token list', async () => {
      const metadata = await service.getMetadata(USDC_ADDRESS, 1);

      expect(metadata.name).toBe('USD Coin');
      expect(metadata.symbol).toBe('USDC');
      expect(metadata.decimals).toBe(6);
      expect(metadata.logoURI).toBeDefined();
      // Should not have called multicall
      expect(mockClient.multicall).not.toHaveBeenCalled();
    });

    it('fetches metadata from chain for unknown tokens', async () => {
      mockClient.multicall.mockResolvedValue([
        { status: 'success', result: 'Custom Token' },
        { status: 'success', result: 'CTK' },
        { status: 'success', result: 18 },
      ]);

      const metadata = await service.getMetadata(UNKNOWN_TOKEN, 1);

      expect(metadata.name).toBe('Custom Token');
      expect(metadata.symbol).toBe('CTK');
      expect(metadata.decimals).toBe(18);
      expect(mockClient.multicall).toHaveBeenCalledTimes(1);
    });

    it('handles failed multicall results with defaults', async () => {
      mockClient.multicall.mockResolvedValue([
        { status: 'failure', error: new Error('revert') },
        { status: 'failure', error: new Error('revert') },
        { status: 'failure', error: new Error('revert') },
      ]);

      const metadata = await service.getMetadata(UNKNOWN_TOKEN, 1);

      expect(metadata.name).toBe('Unknown');
      expect(metadata.symbol).toBe('???');
      expect(metadata.decimals).toBe(18);
    });

    it('caches metadata after first fetch', async () => {
      mockClient.multicall.mockResolvedValue([
        { status: 'success', result: 'Cached Token' },
        { status: 'success', result: 'CACHE' },
        { status: 'success', result: 18 },
      ]);

      await service.getMetadata(UNKNOWN_TOKEN, 1);
      await service.getMetadata(UNKNOWN_TOKEN, 1);

      // Should only call multicall once due to caching
      expect(mockClient.multicall).toHaveBeenCalledTimes(1);
    });

    it('clearCache resets the metadata cache', async () => {
      mockClient.multicall.mockResolvedValue([
        { status: 'success', result: 'Token' },
        { status: 'success', result: 'TKN' },
        { status: 'success', result: 18 },
      ]);

      await service.getMetadata(UNKNOWN_TOKEN, 1);
      service.clearCache();
      await service.getMetadata(UNKNOWN_TOKEN, 1);

      expect(mockClient.multicall).toHaveBeenCalledTimes(2);
    });
  });

  describe('getBatchBalances', () => {
    const tokens: TokenInfo[] = [
      { address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', name: 'USDC', symbol: 'USDC', decimals: 6 },
      { address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', name: 'WETH', symbol: 'WETH', decimals: 18 },
    ];

    it('returns batch balances via multicall', async () => {
      mockClient.multicall.mockResolvedValue([
        { status: 'success', result: 5000000n },     // 5 USDC
        { status: 'success', result: 2000000000000000000n }, // 2 WETH
      ]);

      const results = await service.getBatchBalances(MOCK_ADDRESS, tokens, 1);

      expect(results).toHaveLength(2);
      expect(results[0].token.symbol).toBe('USDC');
      expect(results[0].balance.formatted).toBe('5');
      expect(results[1].token.symbol).toBe('WETH');
      expect(results[1].balance.formatted).toBe('2');
    });

    it('returns empty array for empty token list', async () => {
      const results = await service.getBatchBalances(MOCK_ADDRESS, [], 1);
      expect(results).toEqual([]);
      expect(mockClient.multicall).not.toHaveBeenCalled();
    });

    it('handles failed multicall results with zero balance', async () => {
      mockClient.multicall.mockResolvedValue([
        { status: 'failure', error: new Error('revert') },
        { status: 'success', result: 1000000000000000000n },
      ]);

      const results = await service.getBatchBalances(MOCK_ADDRESS, tokens, 1);

      expect(results[0].balance.raw).toBe(0n);
      expect(results[0].balance.formatted).toBe('0');
      expect(results[1].balance.raw).toBe(1000000000000000000n);
    });
  });
});
