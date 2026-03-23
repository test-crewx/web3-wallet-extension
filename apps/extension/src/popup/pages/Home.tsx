import React from "react";
import { useNavigate } from "react-router-dom";

export const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b border-gray-700">
        <h1 className="text-lg font-semibold">Web3 Wallet</h1>
        <p className="text-sm text-gray-400">Ethereum Mainnet</p>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <p className="text-3xl font-bold">0.00 ETH</p>
        <p className="text-gray-400 text-sm mt-1">$0.00 USD</p>
      </div>

      <div className="grid grid-cols-4 gap-2 px-4 pb-4">
        <button
          onClick={() => navigate("/send")}
          className="flex flex-col items-center gap-1 p-3 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
        >
          <span className="text-lg">Send</span>
        </button>
        <button
          onClick={() => navigate("/receive")}
          className="flex flex-col items-center gap-1 p-3 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
        >
          <span className="text-lg">Receive</span>
        </button>
        <button
          onClick={() => navigate("/swap")}
          className="flex flex-col items-center gap-1 p-3 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
        >
          <span className="text-lg">Swap</span>
        </button>
        <button
          onClick={() => navigate("/nfts")}
          className="flex flex-col items-center gap-1 p-3 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
        >
          <span className="text-lg">NFTs</span>
        </button>
      </div>

      <nav className="border-t border-gray-700 p-3 flex justify-around">
        <button className="text-sm text-white">Home</button>
        <button
          onClick={() => navigate("/settings")}
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Settings
        </button>
      </nav>
    </div>
  );
};
