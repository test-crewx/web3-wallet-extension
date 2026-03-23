import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TokenService } from '../token-service.js';
import type { PublicClient, Transport } from 'viem';

function createMockClient(overrides: Partial<PublicClient<Transport>> = {}) {
  return {
    getBalance: vi.fn(),
    readContract: vi.fn(),
    multicall: vi.fn(),
    ...overrides,
  } as unknown as PublicClient<Transport>;
}

describe('TokenService', () => {
  let mockClient: ReturnType<typeof createMockClient>;
  let service: TokenService;

  beforeEach(() => {
    mockClient = createMockClient();
    service = new TokenService({ client: mockClient });
  });

  describe('getNativeBalance', () => {
    it('returns formatted ETH balance', async () => {
      (mockClient.getBalance as ReturnType<typeof vi.fn>).mockResolvedValue(
        1_500_000_000_000_000_000n,
      );

      const result = await service.getNativeBalance('0x1234567890abcdef1234567890abcdef12345678', 1);

      expect(result.raw).toBe(1_500_000_000_000_000_000n);
      expect(result.formatted).toBe('1.5');
      expect(result.decimals).toBe(18);
      expect(result.symbol).toBe('ETH');
    });

    it('returns MATIC symbol for Polygon', async () => {
      (mockClient.getBalance as ReturnType<typeof vi.fn>).mockResolvedValue(0n);

      const result = await service.getNativeBalance(
        '0x1234567890abcdef1234567890abcdef12345678',
        137,
      );

      expect(result.symbol).toBe('MATIC');
    });
  });

  describe('getBalance', () => {
    it('returns formatted ERC-20 balance using metadata from built-in list', async () => {
      // USDC on Ethereum (6 decimals, in built-in list)
      const usdcAddress = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
      (mockClient.readContract as ReturnType<typeof vi.fn>).mockResolvedValue(1_000_000n); // 1 USDC

      const result = await service.getBalance(
        '0x1234567890abcdef1234567890abcdef12345678',
        usdcAddress,
        1,
      );

      expect(result.raw).toBe(1_000_000n);
      expect(result.formatted).toBe('1');
      expect(result.decimals).toBe(6);
      expect(result.symbol).toBe('USDC');
    });

    it('fetches metadata from chain for unknown tokens', async () => {
      const unknownToken = '0x0000000000000000000000000000000000000042';

      // multicall for metadata
      (mockClient.multicall as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        { status: 'success', result: 'Test Token' },
        { status: 'success', result: 'TEST' },
        { status: 'success', result: 18 },
      ]);

      // readContract for balance
      (mockClient.readContract as ReturnType<typeof vi.fn>).mockResolvedValue(
        2_000_000_000_000_000_000n,
      );

      const result = await service.getBalance(
        '0x1234567890abcdef1234567890abcdef12345678',
        unknownToken,
        1,
      );

      expect(result.formatted).toBe('2');
      expect(result.symbol).toBe('TEST');
      expect(result.decimals).toBe(18);
    });
  });

  describe('getMetadata', () => {
    it('returns metadata from built-in list without RPC call', async () => {
      const usdcAddress = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';

      const metadata = await service.getMetadata(usdcAddress, 1);

      expect(metadata.name).toBe('USD Coin');
      expect(metadata.symbol).toBe('USDC');
      expect(metadata.decimals).toBe(6);
      expect(metadata.logoURI).toBeDefined();
      expect(mockClient.multicall).not.toHaveBeenCalled();
    });

    it('fetches metadata from chain via multicall for unknown tokens', async () => {
      const unknownToken = '0x0000000000000000000000000000000000000042';

      (mockClient.multicall as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        { status: 'success', result: 'My Token' },
        { status: 'success', result: 'MYT' },
        { status: 'success', result: 8 },
      ]);

      const metadata = await service.getMetadata(unknownToken, 1);

      expect(metadata.name).toBe('My Token');
      expect(metadata.symbol).toBe('MYT');
      expect(metadata.decimals).toBe(8);
    });

    it('handles failed multicall results gracefully', async () => {
      const unknownToken = '0x0000000000000000000000000000000000000042';

      (mockClient.multicall as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        { status: 'failure', error: new Error('revert') },
        { status: 'failure', error: new Error('revert') },
        { status: 'failure', error: new Error('revert') },
      ]);

      const metadata = await service.getMetadata(unknownToken, 1);

      expect(metadata.name).toBe('Unknown');
      expect(metadata.symbol).toBe('???');
      expect(metadata.decimals).toBe(18);
    });

    it('caches metadata after first fetch', async () => {
      const unknownToken = '0x0000000000000000000000000000000000000042';

      (mockClient.multicall as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        { status: 'success', result: 'Cached Token' },
        { status: 'success', result: 'CACHE' },
        { status: 'success', result: 18 },
      ]);

      await service.getMetadata(unknownToken, 1);
      await service.getMetadata(unknownToken, 1);

      expect(mockClient.multicall).toHaveBeenCalledTimes(1);
    });
  });

  describe('getBatchBalances', () => {
    it('fetches multiple token balances via multicall', async () => {
      const tokens = [
        { address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' as `0x${string}`, name: 'USD Coin', symbol: 'USDC', decimals: 6 },
        { address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' as `0x${string}`, name: 'Wrapped Ether', symbol: 'WETH', decimals: 18 },
      ];

      (mockClient.multicall as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        { status: 'success', result: 5_000_000n }, // 5 USDC
        { status: 'success', result: 1_000_000_000_000_000_000n }, // 1 WETH
      ]);

      const results = await service.getBatchBalances(
        '0x1234567890abcdef1234567890abcdef12345678',
        tokens,
        1,
      );

      expect(results).toHaveLength(2);
      expect(results[0].balance.formatted).toBe('5');
      expect(results[0].balance.symbol).toBe('USDC');
      expect(results[1].balance.formatted).toBe('1');
      expect(results[1].balance.symbol).toBe('WETH');
    });

    it('handles failed balance reads gracefully', async () => {
      const tokens = [
        { address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' as `0x${string}`, name: 'USD Coin', symbol: 'USDC', decimals: 6 },
      ];

      (mockClient.multicall as ReturnType<typeof vi.fn>).mockResolvedValueOnce([
        { status: 'failure', error: new Error('revert') },
      ]);

      const results = await service.getBatchBalances(
        '0x1234567890abcdef1234567890abcdef12345678',
        tokens,
        1,
      );

      expect(results[0].balance.raw).toBe(0n);
      expect(results[0].balance.formatted).toBe('0');
    });

    it('returns empty array for empty token list', async () => {
      const results = await service.getBatchBalances(
        '0x1234567890abcdef1234567890abcdef12345678',
        [],
        1,
      );

      expect(results).toEqual([]);
      expect(mockClient.multicall).not.toHaveBeenCalled();
    });
  });

  describe('clearCache', () => {
    it('clears metadata cache', async () => {
      const unknownToken = '0x0000000000000000000000000000000000000042';

      (mockClient.multicall as ReturnType<typeof vi.fn>).mockResolvedValue([
        { status: 'success', result: 'Token' },
        { status: 'success', result: 'TKN' },
        { status: 'success', result: 18 },
      ]);

      await service.getMetadata(unknownToken, 1);
      service.clearCache();
      await service.getMetadata(unknownToken, 1);

      expect(mockClient.multicall).toHaveBeenCalledTimes(2);
    });
  });
});
