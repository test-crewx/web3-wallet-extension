import {
  ChainConfig,
  ProviderInterface,
  TransactionRequest,
  TransactionResponse,
  BlockInfo,
} from './types';

export abstract class BaseProvider implements ProviderInterface {
  protected config: ChainConfig;

  constructor(config: ChainConfig) {
    this.config = config;
  }

  getConfig(): ChainConfig {
    return this.config;
  }

  getChainName(): string {
    return this.config.name;
  }

  abstract getChainId(): Promise<number>;
  abstract getBalance(address: string): Promise<string>;
  abstract sendTransaction(tx: TransactionRequest): Promise<TransactionResponse>;
  abstract getBlock(blockNumber: number): Promise<BlockInfo>;
  abstract isConnected(): boolean;
}
