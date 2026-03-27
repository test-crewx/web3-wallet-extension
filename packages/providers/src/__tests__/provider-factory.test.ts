import { ProviderFactory } from '../provider-factory';
import { EthereumProvider } from '../chains/ethereum';
import { PolygonProvider } from '../chains/polygon';
import { ArbitrumProvider } from '../chains/arbitrum';

describe('ProviderFactory', () => {
  describe('create()', () => {
    it('should return EthereumProvider for chainId 1', () => {
      const provider = ProviderFactory.create(1);
      expect(provider).toBeInstanceOf(EthereumProvider);
    });

    it('should return PolygonProvider for chainId 137', () => {
      const provider = ProviderFactory.create(137);
      expect(provider).toBeInstanceOf(PolygonProvider);
    });

    it('should return ArbitrumProvider for chainId 42161', () => {
      const provider = ProviderFactory.create(42161);
      expect(provider).toBeInstanceOf(ArbitrumProvider);
    });

    it('should throw error for unsupported chainId', () => {
      expect(() => ProviderFactory.create(999)).toThrow('Unsupported chain ID: 999');
    });

    it('should accept custom rpcUrl', () => {
      const provider = ProviderFactory.create(1, 'https://custom-rpc.example.com');
      expect(provider.getConfig().rpcUrl).toBe('https://custom-rpc.example.com');
    });
  });

  describe('getSupportedChains()', () => {
    it('should return 3 supported chains', () => {
      const chains = ProviderFactory.getSupportedChains();
      expect(chains).toHaveLength(3);
    });

    it('should include Ethereum, Polygon, and Arbitrum', () => {
      const chains = ProviderFactory.getSupportedChains();
      const chainIds = chains.map(c => c.chainId);
      expect(chainIds).toContain(1);
      expect(chainIds).toContain(137);
      expect(chainIds).toContain(42161);
    });
  });
});

describe('EthereumProvider', () => {
  let provider: EthereumProvider;

  beforeEach(() => {
    provider = new EthereumProvider();
  });

  it('should have correct chainId in config', () => {
    expect(provider.getConfig().chainId).toBe(1);
  });

  it('should return correct chainId', async () => {
    const chainId = await provider.getChainId();
    expect(chainId).toBe(1);
  });

  it('should be connected', () => {
    expect(provider.isConnected()).toBe(true);
  });

  it('should return a string balance', async () => {
    const balance = await provider.getBalance('0x1234567890123456789012345678901234567890');
    expect(typeof balance).toBe('string');
    expect(balance.length).toBeGreaterThan(0);
  });

  it('should return transaction with hash', async () => {
    const tx = await provider.sendTransaction({
      to: '0x1234567890123456789012345678901234567890',
      value: '1000000000000000000',
    });
    expect(tx.hash).toBeDefined();
    expect(typeof tx.hash).toBe('string');
    expect(tx.chainId).toBe(1);
  });

  it('should return block info', async () => {
    const block = await provider.getBlock(18000000);
    expect(block.number).toBe(18000000);
    expect(block.hash).toBeDefined();
  });

  it('should return correct chain name', () => {
    expect(provider.getChainName()).toBe('Ethereum Mainnet');
  });
});

describe('PolygonProvider', () => {
  let provider: PolygonProvider;

  beforeEach(() => {
    provider = new PolygonProvider();
  });

  it('should have correct chainId in config', () => {
    expect(provider.getConfig().chainId).toBe(137);
  });

  it('should return correct chainId', async () => {
    const chainId = await provider.getChainId();
    expect(chainId).toBe(137);
  });

  it('should be connected', () => {
    expect(provider.isConnected()).toBe(true);
  });

  it('should return a string balance', async () => {
    const balance = await provider.getBalance('0x1234567890123456789012345678901234567890');
    expect(typeof balance).toBe('string');
  });

  it('should return transaction with hash', async () => {
    const tx = await provider.sendTransaction({
      to: '0x1234567890123456789012345678901234567890',
    });
    expect(tx.hash).toBeDefined();
    expect(tx.chainId).toBe(137);
  });
});

describe('ArbitrumProvider', () => {
  let provider: ArbitrumProvider;

  beforeEach(() => {
    provider = new ArbitrumProvider();
  });

  it('should have correct chainId in config', () => {
    expect(provider.getConfig().chainId).toBe(42161);
  });

  it('should return correct chainId', async () => {
    const chainId = await provider.getChainId();
    expect(chainId).toBe(42161);
  });

  it('should be connected', () => {
    expect(provider.isConnected()).toBe(true);
  });

  it('should return a string balance', async () => {
    const balance = await provider.getBalance('0x1234567890123456789012345678901234567890');
    expect(typeof balance).toBe('string');
  });

  it('should return transaction with hash', async () => {
    const tx = await provider.sendTransaction({
      to: '0x1234567890123456789012345678901234567890',
    });
    expect(tx.hash).toBeDefined();
    expect(tx.chainId).toBe(42161);
  });
});
