import { BaseProvider } from '../base-provider';
import { ChainConfig, TransactionRequest, TransactionResponse, BlockInfo } from '../types';

const ETHEREUM_CONFIG: ChainConfig = {
  chainId: 1,
  name: 'Ethereum Mainnet',
  rpcUrl: 'https://mainnet.infura.io/v3/YOUR_API_KEY',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  blockExplorerUrl: 'https://etherscan.io',
};

export class EthereumProvider extends BaseProvider {
  constructor(rpcUrl?: string) {
    const config = rpcUrl ? { ...ETHEREUM_CONFIG, rpcUrl } : ETHEREUM_CONFIG;
    super(config);
  }

  async getChainId(): Promise<number> {
    return Promise.resolve(this.config.chainId);
  }

  async getBalance(address: string): Promise<string> {
    // Stub implementation - returns simulated ETH balance
    void address;
    return Promise.resolve('1000000000000000000'); // 1 ETH in wei
  }

  async sendTransaction(tx: TransactionRequest): Promise<TransactionResponse> {
    // Stub implementation
    return Promise.resolve({
      hash: '0x' + '1'.repeat(64),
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
      hash: '0x' + 'a'.repeat(64),
      timestamp: Math.floor(Date.now() / 1000),
      transactions: [],
    });
  }

  isConnected(): boolean {
    return true;
  }
}
