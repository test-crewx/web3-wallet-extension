import React from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card } from "@web3-wallet/ui";

export const Receive: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b border-wallet-border flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          Back
        </Button>
        <h1 className="text-lg font-semibold text-wallet-text">Receive</h1>
      </header>

      <div className="flex-1 p-4 flex flex-col items-center justify-center space-y-4">
        <Card variant="elevated">
          <div className="text-center py-6 px-4">
            <div className="w-32 h-32 mx-auto mb-4 bg-wallet-surface rounded-lg flex items-center justify-center">
              <span className="text-wallet-text-tertiary text-sm">QR Code</span>
            </div>
            <p className="text-sm text-wallet-text-secondary break-all">
              0x0000...0000
            </p>
          </div>
        </Card>
        <Button variant="secondary" fullWidth>
          Copy Address
        </Button>
      </div>
    </div>
  );
};
