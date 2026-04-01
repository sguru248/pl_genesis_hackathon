"use client";

import { useState, useEffect, useRef } from "react";
import {
  connectMetaMask,
  connectDemoWallet,
  disconnectWallet,
  getWalletState,
  onWalletChange,
  shortenAddress,
  type WalletState,
} from "@/lib/wallet";

export default function WalletButton() {
  const [wallet, setWallet] = useState<WalletState>(getWalletState());
  const [showMenu, setShowMenu] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return onWalletChange(setWallet);
  }, []);

  // Close menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleMetaMask = async () => {
    setConnecting(true);
    setShowMenu(false);
    await connectMetaMask();
    setConnecting(false);
  };

  const handleDemo = () => {
    setShowMenu(false);
    connectDemoWallet();
  };

  if (wallet.connected && wallet.address) {
    return (
      <div className="flex items-center gap-2">
        <div className="px-3 py-1.5 text-xs rounded-lg bg-gray-800 border border-gray-700">
          <span className="text-green-400 mr-1.5">&#x2022;</span>
          <span className="font-mono text-gray-300">{shortenAddress(wallet.address)}</span>
          {wallet.mode === "demo" && (
            <span className="ml-1.5 text-yellow-500">(demo)</span>
          )}
        </div>
        <button
          onClick={disconnectWallet}
          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 transition-colors text-gray-400"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setShowMenu(!showMenu)}
        disabled={connecting}
        className="px-4 py-2 text-sm font-medium rounded-lg bg-purple-600 hover:bg-purple-700 transition-colors disabled:opacity-50"
      >
        {connecting ? "Connecting..." : "Connect Wallet"}
      </button>

      {showMenu && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl bg-gray-900 border border-gray-700 shadow-2xl z-50 overflow-hidden">
          <div className="p-3 border-b border-gray-800">
            <p className="text-xs text-gray-400 font-medium">Choose connection method</p>
          </div>

          <button
            onClick={handleMetaMask}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-800 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center text-orange-400 font-bold text-xs">
              MM
            </div>
            <div>
              <p className="text-sm font-medium text-gray-200">MetaMask</p>
              <p className="text-xs text-gray-500">Connect your browser wallet</p>
            </div>
          </button>

          <button
            onClick={handleDemo}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-800 transition-colors text-left border-t border-gray-800"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold text-xs">
              DM
            </div>
            <div>
              <p className="text-sm font-medium text-gray-200">Demo Mode</p>
              <p className="text-xs text-gray-500">No wallet needed — simulated</p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
