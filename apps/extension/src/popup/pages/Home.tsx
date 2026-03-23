import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, Spinner } from "@web3-wallet/ui";

interface WalletState {
  address: string | null;
  chainId: number;
  isLocked: boolean;
}

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [walletState, setWalletState] = useState<WalletState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "GET_WALLET_STATE" }, (response) => {
        setWalletState(response as WalletState);
        setLoading(false);
      });
    } else {
      // Fallback for development outside extension context
      setWalletState({ address: null, chainId: 1, isLocked: true });
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner size="lg" />
      </div>
    );
  }

  const chainName =
    walletState?.chainId === 1
      ? "Ethereum Mainnet"
      : walletState?.chainId === 137
        ? "Polygon"
        : walletState?.chainId === 42161
          ? "Arbitrum"
          : "Unknown";

  const shortAddress = walletState?.address
    ? `${walletState.address.slice(0, 6)}...${walletState.address.slice(-4)}`
    : "Not connected";

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b border-wallet-border">
        <h1 className="text-lg font-semibold text-wallet-text">Web3 Wallet</h1>
        <p className="text-sm text-wallet-text-secondary">{chainName}</p>
      </header>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        <Card variant="elevated">
          <div className="text-center py-4">
            <p className="text-sm text-wallet-text-secondary mb-1">
              {shortAddress}
            </p>
            <p className="text-3xl font-bold text-wallet-text">0.00 ETH</p>
            <p className="text-wallet-text-tertiary text-sm mt-1">$0.00 USD</p>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="primary" fullWidth onClick={() => navigate("/send")}>
            Send
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => navigate("/receive")}
          >
            Receive
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="ghost" fullWidth onClick={() => navigate("/swap")}>
            Swap
          </Button>
          <Button variant="ghost" fullWidth onClick={() => navigate("/nfts")}>
            NFTs
          </Button>
        </div>
      </div>

      <nav className="border-t border-wallet-border p-3 flex justify-around">
        <Button variant="ghost" size="sm">
          Home
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/settings")}
        >
          Settings
        </Button>
      </nav>
    </div>
  );
};
