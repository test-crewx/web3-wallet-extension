import React from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card } from "@web3-wallet/ui";

export const NFTs: React.FC = () => {
  const navigate = useNavigate();

  const placeholderNfts = [
    { id: "1", name: "NFT #1", collection: "Collection A" },
    { id: "2", name: "NFT #2", collection: "Collection B" },
    { id: "3", name: "NFT #3", collection: "Collection A" },
  ];

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b border-wallet-border flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          Back
        </Button>
        <h1 className="text-lg font-semibold text-wallet-text">NFTs</h1>
      </header>

      <div className="flex-1 p-4 overflow-y-auto">
        <div className="grid grid-cols-2 gap-3">
          {placeholderNfts.map((nft) => (
            <Card key={nft.id} variant="elevated" hoverable>
              <div className="aspect-square bg-wallet-surface rounded mb-2 flex items-center justify-center">
                <span className="text-wallet-text-tertiary text-xs">Image</span>
              </div>
              <p className="text-sm font-medium text-wallet-text truncate">
                {nft.name}
              </p>
              <p className="text-xs text-wallet-text-secondary truncate">
                {nft.collection}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
