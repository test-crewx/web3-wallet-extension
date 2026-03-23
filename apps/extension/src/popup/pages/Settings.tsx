import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, useToast } from "@web3-wallet/ui";
import { SUPPORTED_CHAINS } from "@web3-wallet/core";

type SupportedChainId = 1 | 137 | 42161;

export const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedChain, setSelectedChain] = useState<SupportedChainId>(1);

  const chains = Object.entries(SUPPORTED_CHAINS) as [
    string,
    { name: string },
  ][];

  const handleChainChange = (chainId: SupportedChainId) => {
    setSelectedChain(chainId);
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({
        type: "SET_WALLET_STATE",
        payload: { chainId },
      });
    }
    toast(`Switched to chain ${chainId}`, { type: "success" });
  };

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b border-wallet-border flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          Back
        </Button>
        <h1 className="text-lg font-semibold text-wallet-text">Settings</h1>
      </header>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        <Card header={<h2 className="text-sm font-semibold text-wallet-text">Network</h2>}>
          <div className="space-y-2">
            {chains.map(([id, chain]) => (
              <Button
                key={id}
                variant={selectedChain === Number(id) ? "primary" : "ghost"}
                fullWidth
                size="sm"
                onClick={() => handleChainChange(Number(id) as SupportedChainId)}
              >
                {chain.name}
              </Button>
            ))}
          </div>
        </Card>

        <Card header={<h2 className="text-sm font-semibold text-wallet-text">About</h2>}>
          <div className="space-y-1">
            <p className="text-sm text-wallet-text-secondary">Version: 0.1.0</p>
            <p className="text-sm text-wallet-text-secondary">
              Web3 Wallet Extension
            </p>
          </div>
        </Card>

        <Button variant="danger" fullWidth>
          Lock Wallet
        </Button>
      </div>
    </div>
  );
};
