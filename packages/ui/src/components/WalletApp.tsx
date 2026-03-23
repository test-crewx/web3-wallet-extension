import React from "react";

export interface WalletAppProps {
  children?: React.ReactNode;
  className?: string;
}

export const WalletApp: React.FC<WalletAppProps> = ({
  children,
  className = "",
}) => {
  return (
    <div
      className={`w-[360px] h-[600px] bg-wallet-bg text-wallet-text font-wallet overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
};
