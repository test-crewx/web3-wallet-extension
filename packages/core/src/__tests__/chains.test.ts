import { describe, it, expect } from 'vitest';
import { getChain, SUPPORTED_CHAINS } from '../chains.js';

describe('chains', () => {
  it('returns Ethereum mainnet for chainId 1', () => {
    const chain = getChain(1);
    expect(chain.id).toBe(1);
    expect(chain.name).toBe('Ethereum');
  });

  it('returns Polygon for chainId 137', () => {
    const chain = getChain(137);
    expect(chain.id).toBe(137);
    expect(chain.name).toBe('Polygon');
  });

  it('returns Arbitrum for chainId 42161', () => {
    const chain = getChain(42161);
    expect(chain.id).toBe(42161);
    expect(chain.name).toContain('Arbitrum');
  });

  it('throws for unsupported chain', () => {
    expect(() => getChain(999 as never)).toThrow('Unsupported chain');
  });

  it('SUPPORTED_CHAINS has all 3 chains', () => {
    expect(Object.keys(SUPPORTED_CHAINS)).toHaveLength(3);
  });
});
