import { describe, it, expect } from 'vitest';
import { BUILT_IN_TOKENS, getBuiltInTokens, findBuiltInToken } from '../token-list';

describe('Token List', () => {
  describe('BUILT_IN_TOKENS', () => {
    it('has tokens for all supported chains', () => {
      expect(BUILT_IN_TOKENS[1]).toBeDefined();
      expect(BUILT_IN_TOKENS[137]).toBeDefined();
      expect(BUILT_IN_TOKENS[42161]).toBeDefined();
    });

    it('includes USDC, USDT, WETH, DAI on each chain', () => {
      for (const chainId of [1, 137, 42161] as const) {
        const tokens = BUILT_IN_TOKENS[chainId];
        const symbols = tokens.map((t) => t.symbol);
        expect(symbols).toContain('USDC');
        expect(symbols).toContain('USDT');
        expect(symbols).toContain('WETH');
        expect(symbols).toContain('DAI');
      }
    });

    it('has correct decimals for USDC (6) and WETH (18)', () => {
      const usdc = BUILT_IN_TOKENS[1].find((t) => t.symbol === 'USDC');
      const weth = BUILT_IN_TOKENS[1].find((t) => t.symbol === 'WETH');
      expect(usdc?.decimals).toBe(6);
      expect(weth?.decimals).toBe(18);
    });
  });

  describe('getBuiltInTokens', () => {
    it('returns tokens for a valid chain', () => {
      const tokens = getBuiltInTokens(1);
      expect(tokens.length).toBeGreaterThan(0);
    });

    it('returns empty array for unknown chain', () => {
      const tokens = getBuiltInTokens(999 as any);
      expect(tokens).toEqual([]);
    });
  });

  describe('findBuiltInToken', () => {
    it('finds USDC on Ethereum by address', () => {
      const token = findBuiltInToken('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', 1);
      expect(token).toBeDefined();
      expect(token?.symbol).toBe('USDC');
    });

    it('is case-insensitive', () => {
      const token = findBuiltInToken('0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', 1);
      expect(token?.symbol).toBe('USDC');
    });

    it('returns undefined for unknown token', () => {
      const token = findBuiltInToken('0x0000000000000000000000000000000000000001', 1);
      expect(token).toBeUndefined();
    });
  });
});
