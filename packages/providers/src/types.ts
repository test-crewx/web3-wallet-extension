export interface NativeCurrency {
  name: string;
  symbol: string;
  decimals: number;
}

export interface ChainConfig {
  chainId: number;
  name: string;
  rpcUrl: string;
  nativeCurrency: NativeCurrency;
  blockExplorerUrl?: string;
}

export interface TransactionRequest {
  to: string;
  from?: string;
  value?: string;
  data?: string;
  gasLimit?: string;
  gasPrice?: string;
}

export interface TransactionResponse {
  hash: string;
  chainId: number;
  from: string;
  to: string;
  value: string;
  data: string;
}

export interface BlockInfo {
  number: number;
  hash: string;
  timestamp: number;
  transactions: string[];
}

export interface ProviderInterface {
  getChainId(): Promise<number>;
  getBalance(address: string): Promise<string>;
  sendTransaction(tx: TransactionRequest): Promise<TransactionResponse>;
  getBlock(blockNumber: number): Promise<BlockInfo>;
  isConnected(): boolean;
}
