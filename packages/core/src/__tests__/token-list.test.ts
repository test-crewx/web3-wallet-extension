import { describe, it, expect } from 'vitest';
import { getBuiltInTokens, findBuiltInToken, BUILT_IN_TOKENS } from '../token-list.js';

describe('token-list', () => {
  it('returns tokens for Ethereum mainnet', () => {
    const tokens = getBuiltInTokens(1);
    expect(tokens.length).toBeGreaterThanOrEqual(4);
    expect(tokens.map((t) => t.symbol)).toContain('USDC');
    expect(tokens.map((t) => t.symbol)).toContain('USDT');
    expect(tokens.map((t) => t.symbol)).toContain('WETH');
    expect(tokens.map((t) => t.symbol)).toContain('DAI');
  });

  it('returns tokens for Polygon', () => {
    const tokens = getBuiltInTokens(137);
    expect(tokens.length).toBeGreaterThanOrEqual(4);
  });

  it('returns tokens for Arbitrum', () => {
    const tokens = getBuiltInTokens(42161);
    expect(tokens.length).toBeGreaterThanOrEqual(4);
  });

  it('finds token by address (case-insensitive)', () => {
    const usdc = findBuiltInToken('0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', 1);
    expect(usdc).toBeDefined();
    expect(usdc!.symbol).toBe('USDC');
  });

  it('returns undefined for unknown token', () => {
    const result = findBuiltInToken('0x0000000000000000000000000000000000000001', 1);
    expect(result).toBeUndefined();
  });

  it('all tokens have required fields', () => {
    for (const [, tokens] of Object.entries(BUILT_IN_TOKENS)) {
      for (const token of tokens) {
        expect(token.address).toMatch(/^0x[a-fA-F0-9]{40}$/);
        expect(token.name).toBeTruthy();
        expect(token.symbol).toBeTruthy();
        expect(token.decimals).toBeGreaterThan(0);
      }
    }
  });
});
