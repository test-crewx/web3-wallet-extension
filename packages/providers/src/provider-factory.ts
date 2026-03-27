import { BaseProvider } from './base-provider';
import { ChainConfig } from './types';
import { EthereumProvider } from './chains/ethereum';
import { PolygonProvider } from './chains/polygon';
import { ArbitrumProvider } from './chains/arbitrum';

export class ProviderFactory {
  static create(chainId: number, rpcUrl?: string): BaseProvider {
    switch (chainId) {
      case 1:
        return new EthereumProvider(rpcUrl);
      case 137:
        return new PolygonProvider(rpcUrl);
      case 42161:
        return new ArbitrumProvider(rpcUrl);
      default:
        throw new Error(`Unsupported chain ID: ${chainId}. Supported chains: 1 (Ethereum), 137 (Polygon), 42161 (Arbitrum)`);
    }
  }

  static getSupportedChains(): ChainConfig[] {
    return [
      new EthereumProvider().getConfig(),
      new PolygonProvider().getConfig(),
      new ArbitrumProvider().getConfig(),
    ];
  }
}
