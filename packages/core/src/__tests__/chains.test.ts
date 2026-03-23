import { describe, it, expect } from 'vitest';
import { SUPPORTED_CHAINS, getChain } from '../chains';

describe('Chains', () => {
  it('supports Ethereum, Polygon, and Arbitrum', () => {
    expect(SUPPORTED_CHAINS[1]).toBeDefined();
    expect(SUPPORTED_CHAINS[137]).toBeDefined();
    expect(SUPPORTED_CHAINS[42161]).toBeDefined();
  });

  it('getChain returns correct chain', () => {
    const eth = getChain(1);
    expect(eth.id).toBe(1);
    expect(eth.name).toBe('Ethereum');

    const polygon = getChain(137);
    expect(polygon.id).toBe(137);
  });

  it('getChain throws for unsupported chain', () => {
    expect(() => getChain(999 as any)).toThrow('Unsupported chain: 999');
  });
});
