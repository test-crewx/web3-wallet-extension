import { BaseProvider } from '../base-provider';
import { ChainConfig, TransactionRequest, TransactionResponse, BlockInfo } from '../types';

const ARBITRUM_CONFIG: ChainConfig = {
  chainId: 42161,
  name: 'Arbitrum One',
  rpcUrl: 'https://arb1.arbitrum.io/rpc',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  blockExplorerUrl: 'https://arbiscan.io',
};

export class ArbitrumProvider extends BaseProvider {
  constructor(rpcUrl?: string) {
    const config = rpcUrl ? { ...ARBITRUM_CONFIG, rpcUrl } : ARBITRUM_CONFIG;
    super(config);
  }

  async getChainId(): Promise<number> {
    return Promise.resolve(this.config.chainId);
  }

  async getBalance(address: string): Promise<string> {
    // Stub implementation - returns simulated ETH balance on Arbitrum
    void address;
    return Promise.resolve('500000000000000000'); // 0.5 ETH in wei
  }

  async sendTransaction(tx: TransactionRequest): Promise<TransactionResponse> {
    // Stub implementation
    return Promise.resolve({
      hash: '0x' + '3'.repeat(64),
      chainId: this.config.chainId,
      from: tx.from ?? '0x0000000000000000000000000000000000000000',
      to: tx.to,
      value: tx.value ?? '0',
      data: tx.data ?? '0x',
    });
  }

  async getBlock(blockNumber: number): Promise<BlockInfo> {
    // Stub implementation
    return Promise.resolve({
      number: blockNumber,
      hash: '0x' + 'c'.repeat(64),
      timestamp: Math.floor(Date.now() / 1000),
      transactions: [],
    });
  }

  isConnected(): boolean {
    return true;
  }
}
