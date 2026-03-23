import React from "react";
import { useNavigate } from "react-router-dom";

export const Receive: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b border-gray-700 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-white"
        >
          Back
        </button>
        <h1 className="text-lg font-semibold">Receive</h1>
      </header>
      <div className="flex-1 flex items-center justify-center p-6">
        <p className="text-gray-400">Receive functionality coming soon</p>
      </div>
    </div>
  );
};
