import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, Input, useToast } from "@web3-wallet/ui";

export const Swap: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");

  const handleSwap = () => {
    if (!fromAmount) {
      toast("Please enter an amount", { type: "warning" });
      return;
    }
    toast("Swap functionality coming soon", { type: "info" });
  };

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b border-wallet-border flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          Back
        </Button>
        <h1 className="text-lg font-semibold text-wallet-text">Swap</h1>
      </header>

      <div className="flex-1 p-4 space-y-4">
        <Card>
          <div className="space-y-3">
            <Input
              label="From"
              placeholder="0.00"
              type="number"
              value={fromAmount}
              onChange={(e) => setFromAmount(e.target.value)}
              rightIcon={<span className="text-wallet-text-secondary text-sm">ETH</span>}
            />
          </div>
        </Card>

        <div className="flex justify-center">
          <div className="w-8 h-8 rounded-full bg-wallet-surface flex items-center justify-center text-wallet-text-secondary">
            ↓
          </div>
        </div>

        <Card>
          <div className="space-y-3">
            <Input
              label="To"
              placeholder="0.00"
              type="number"
              value={toAmount}
              onChange={(e) => setToAmount(e.target.value)}
              rightIcon={<span className="text-wallet-text-secondary text-sm">USDC</span>}
            />
          </div>
        </Card>

        <Button variant="primary" fullWidth onClick={handleSwap}>
          Swap Tokens
        </Button>
      </div>
    </div>
  );
};
