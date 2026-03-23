import { storage } from "../storage";

export interface WalletState {
  address: string | null;
  chainId: number;
  isLocked: boolean;
}

const DEFAULT_WALLET_STATE: WalletState = {
  address: null,
  chainId: 1,
  isLocked: true,
};

// Initialize wallet state on install
chrome.runtime.onInstalled.addListener(async () => {
  const existing = await storage.get<WalletState>("walletState");
  if (!existing) {
    await storage.set("walletState", DEFAULT_WALLET_STATE);
  }
  console.log("Web3 Wallet extension installed");
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  handleMessage(message).then(sendResponse);
  return true; // keep message channel open for async response
});

export async function handleMessage(
  message: { type: string; payload?: unknown }
): Promise<unknown> {
  switch (message.type) {
    case "GET_WALLET_STATE": {
      const state = await storage.get<WalletState>("walletState");
      return state ?? DEFAULT_WALLET_STATE;
    }
    case "SET_WALLET_STATE": {
      const payload = message.payload as Partial<WalletState>;
      const current =
        (await storage.get<WalletState>("walletState")) ?? DEFAULT_WALLET_STATE;
      const updated = { ...current, ...payload };
      await storage.set("walletState", updated);
      return updated;
    }
    default:
      return { error: `Unknown message type: ${message.type}` };
  }
}
