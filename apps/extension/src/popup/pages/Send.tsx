import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, Input, useToast } from "@web3-wallet/ui";

export const Send: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");

  const handleSend = () => {
    if (!recipient || !amount) {
      toast("Please fill in all fields", { type: "warning" });
      return;
    }
    toast("Send functionality coming soon", { type: "info" });
  };

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b border-wallet-border flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          Back
        </Button>
        <h1 className="text-lg font-semibold text-wallet-text">Send</h1>
      </header>

      <div className="flex-1 p-4 space-y-4">
        <Card>
          <div className="space-y-4">
            <Input
              label="Recipient Address"
              placeholder="0x..."
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            />
            <Input
              label="Amount"
              placeholder="0.00"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              rightIcon={<span className="text-wallet-text-secondary text-sm">ETH</span>}
            />
          </div>
        </Card>
        <Button variant="primary" fullWidth onClick={handleSend}>
          Send Transaction
        </Button>
      </div>
    </div>
  );
};
