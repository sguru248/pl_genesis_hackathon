"use client";

import FileUpload from "@/components/FileUpload";
import FileList from "@/components/FileList";
import { useState } from "react";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl sm:text-5xl font-bold">
          <span className="bg-gradient-to-r from-purple-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Your Brain Data,
          </span>
          <br />
          <span className="text-white">Your Rules</span>
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          NeuroVault is a privacy-preserving platform for neural data sovereignty.
          Store your BCI data encrypted on decentralized networks, control who can access it,
          and let researchers compute on your encrypted data — without ever seeing it.
        </p>
        <div className="flex justify-center gap-3 flex-wrap">
          <span className="px-3 py-1.5 text-xs rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
            Zama FHE
          </span>
          <span className="px-3 py-1.5 text-xs rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            Lit Protocol
          </span>
          <span className="px-3 py-1.5 text-xs rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
            Storacha
          </span>
          <span className="px-3 py-1.5 text-xs rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
            Filecoin
          </span>
        </div>
      </div>

      {/* How It Works */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          {
            step: "1",
            title: "Upload",
            desc: "Drop your EEG/BCI files",
            color: "purple",
          },
          {
            step: "2",
            title: "Encrypt",
            desc: "Client-side encryption via Lit",
            color: "cyan",
          },
          {
            step: "3",
            title: "Store",
            desc: "Decentralized on Storacha/Filecoin",
            color: "green",
          },
          {
            step: "4",
            title: "Compute",
            desc: "FHE analysis by Zama",
            color: "blue",
          },
        ].map((item) => (
          <div
            key={item.step}
            className="p-4 rounded-xl bg-gray-900/50 border border-gray-800 text-center"
          >
            <div
              className={`w-8 h-8 mx-auto rounded-full bg-${item.color}-500/20 text-${item.color}-400 flex items-center justify-center text-sm font-bold mb-2`}
            >
              {item.step}
            </div>
            <p className="font-medium text-gray-200 text-sm">{item.title}</p>
            <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Upload Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Upload Neural Data</h2>
        <FileUpload onUploadComplete={() => setRefreshKey((k) => k + 1)} />
      </div>

      {/* File List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Your Neural Data Vault</h2>
        <FileList key={refreshKey} />
      </div>
    </div>
  );
}
