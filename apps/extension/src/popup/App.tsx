import React from "react";
import { ToastProvider, WalletApp } from "@web3-wallet/ui";
import { AppRouter } from "./router";

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <WalletApp>
        <AppRouter />
      </WalletApp>
    </ToastProvider>
  );
};
