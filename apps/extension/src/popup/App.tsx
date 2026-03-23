import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { Home } from "./pages/Home";
import { Send } from "./pages/Send";
import { Receive } from "./pages/Receive";
import { Swap } from "./pages/Swap";
import { NFTs } from "./pages/NFTs";
import { Settings } from "./pages/Settings";

export const App: React.FC = () => {
  return (
    <MemoryRouter>
      <div className="w-[360px] h-[600px] bg-gray-900 text-white font-sans overflow-hidden flex flex-col">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/send" element={<Send />} />
          <Route path="/receive" element={<Receive />} />
          <Route path="/swap" element={<Swap />} />
          <Route path="/nfts" element={<NFTs />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </div>
    </MemoryRouter>
  );
};
