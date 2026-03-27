import { BaseProvider } from '../base-provider';
import { ChainConfig, TransactionRequest, TransactionResponse, BlockInfo } from '../types';

const POLYGON_CONFIG: ChainConfig = {
  chainId: 137,
  name: 'Polygon Mainnet',
  rpcUrl: 'https://polygon-rpc.com',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18,
  },
  blockExplorerUrl: 'https://polygonscan.com',
};

export class PolygonProvider extends BaseProvider {
  constructor(rpcUrl?: string) {
    const config = rpcUrl ? { ...POLYGON_CONFIG, rpcUrl } : POLYGON_CONFIG;
    super(config);
  }

  async getChainId(): Promise<number> {
    return Promise.resolve(this.config.chainId);
  }

  async getBalance(address: string): Promise<string> {
    // Stub implementation - returns simulated MATIC balance
    void address;
    return Promise.resolve('5000000000000000000'); // 5 MATIC in wei
  }

  async sendTransaction(tx: TransactionRequest): Promise<TransactionResponse> {
    // Stub implementation
    return Promise.resolve({
      hash: '0x' + '2'.repeat(64),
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
      hash: '0x' + 'b'.repeat(64),
      timestamp: Math.floor(Date.now() / 1000),
      transactions: [],
    });
  }

  isConnected(): boolean {
    return true;
  }
}
