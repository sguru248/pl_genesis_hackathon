"use client";

import { useState } from "react";
import Link from "next/link";

const sections = [
  {
    id: "overview",
    title: "What is NeuroVault?",
    content: `NeuroVault is a privacy-preserving platform for neural data sovereignty. It lets you upload your brain data (EEG files from devices like Muse, OpenBCI, Emotiv, Neuralink), encrypt it, store it on decentralized networks, and control exactly who can access it.

Researchers can run computations on your encrypted data using Fully Homomorphic Encryption (FHE) — they get analysis results without ever seeing your raw brain data.`,
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
  {
    id: "upload",
    title: "Step 1: Upload Neural Data",
    content: `1. Go to the **Upload** page (home page)
2. **Connect your wallet** by clicking "Connect Wallet" in the top-right (or use demo mode without MetaMask)
3. **Drag and drop** your EEG file onto the upload area, or click to browse
4. Supported formats: .edf, .bdf, .csv, .eeg, .set, .fif
5. The file is **encrypted client-side** using Lit Protocol (AES-256-GCM) before anything leaves your browser
6. The encrypted file is uploaded to **Storacha** (decentralized hot storage) and pinned to **Filecoin** (archival)
7. You'll receive a **CID** (Content Identifier) — your unique proof of storage

**Don't have an EEG file?** Download the sample file from /samples/sample_eeg.csv`,
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
    ),
  },
  {
    id: "access",
    title: "Step 2: Set Access Controls",
    content: `After uploading, you control who can access your data:

1. Click **"Manage Access"** on any file in your vault
2. Choose a condition type:
   - **Specific Wallet Address** — Only this Ethereum address can access
   - **Verified Researcher** — Only verified research institutions (by ENS or name)
   - **Time-Limited Access** — Access automatically expires (e.g., 30 days)
   - **Custom Condition** — Define your own rule (e.g., must stake 100 tokens)
3. Enter the condition value and click **"Add"**
4. You can add **multiple conditions** — all must be met for access
5. **Toggle** conditions on/off or **remove** them anytime
6. All changes are logged in the **Consent Audit Trail**

Your data is **private by default** — nobody can access it until you set conditions.`,
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  },
  {
    id: "dashboard",
    title: "Step 3: Monitor on Dashboard",
    content: `The Dashboard gives you a complete overview:

- **Stats panel** — Total files, storage used, active access rules, computation count
- **Data Inventory** — All your uploaded files with CIDs, encryption status, and access condition badges
- **Manage** button on each file to update access controls
- **Consent Audit Trail** — Color-coded log of every action:
  - Green: Uploads
  - Purple: Access granted
  - Red: Access revoked
  - Blue: Computation events

Everything is timestamped and transparent.`,
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
      </svg>
    ),
  },
  {
    id: "researcher",
    title: "Step 4: Researcher — Run FHE Computations",
    content: `If you're a researcher wanting to analyze neural data:

1. Go to the **Researcher** page
2. **Select a dataset** from available files (files with access conditions set)
3. **Choose a computation type:**
   - **Alpha Wave Analysis** — Mean alpha frequency, peak power, dominant channel (8-13 Hz)
   - **Beta Power Spectrum** — Beta band power distribution across brain regions (13-30 Hz)
   - **Sleep Stage Classification** — N1/N2/N3/REM percentages, sleep efficiency
   - **Attention Index** — Theta/Beta ratio, focus duration, alertness level
4. Click **"Run Privacy-Preserving Computation"**
5. Watch the FHE pipeline:
   - Access conditions verified via Lit Protocol
   - Encrypted data loaded from Storacha
   - Zama FHE context initialized
   - Homomorphic computation runs on ciphertexts
   - Only aggregate result is decrypted
6. View results in the **structured table**
7. All computation history is preserved

**Key guarantee:** Your computation runs on ENCRYPTED data. The raw neural data is never decrypted during analysis. 128-bit security.`,
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: "tech",
    title: "Technology Stack",
    content: `NeuroVault integrates four Protocol Labs ecosystem sponsor technologies:

**Zama — Fully Homomorphic Encryption (FHE)**
Enables computation on encrypted data. Researchers compute statistics on your brain data without ever decrypting it. Based on TFHE cryptographic scheme with 128-bit security.

**Lit Protocol — Decentralized Access Control**
Manages encryption keys across a decentralized node network. Your data is encrypted with conditions — only users who meet ALL conditions can access it. No single entity can bypass your rules.

**Storacha — Hot Decentralized Storage**
Content-addressed storage for fast upload and retrieval. Every file gets a unique CID (Content Identifier) based on its content hash. Data is replicated across the network.

**Filecoin — Archival Storage**
Long-term preservation via Storacha's Filecoin pinning. Your neural data is stored permanently on the decentralized Filecoin network.

**Smart Contract (Solidity)**
NeuroVaultConsent.sol records all uploads, access grants, revocations, and computations on-chain for a transparent, immutable audit trail.`,
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    id: "faq",
    title: "FAQ",
    content: `**Is my data really private?**
Yes. Your data is encrypted in your browser before upload using AES-256-GCM. The encryption key is managed by Lit Protocol's decentralized nodes. FHE computation uses Zama's TFHE with 128-bit security — mathematically impossible to extract raw data from computation.

**What if I lose my wallet?**
Your data is stored on Storacha/Filecoin and can be retrieved by CID. However, access control conditions are tied to your wallet. We recommend backing up your wallet seed phrase.

**Can I delete my data?**
You can deactivate access by revoking all conditions. Since data is on decentralized storage, it may persist on the network, but without decryption keys (controlled by Lit Protocol), it's unreadable.

**Do I need MetaMask?**
No. NeuroVault works in demo mode without MetaMask installed. For full functionality (on-chain consent, real access conditions), MetaMask or any EVM wallet is recommended.

**What EEG file formats are supported?**
.edf (European Data Format), .bdf (BioSemi), .csv (comma-separated values), .eeg, .set (EEGLAB), .fif (MNE-Python).

**Who built this?**
Built for PL Genesis: Frontiers of Collaboration Hackathon by Protocol Labs. Powered by Zama, Lit Protocol, Storacha, and Filecoin.`,
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

export default function GuidePage() {
  const [activeSection, setActiveSection] = useState("overview");

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-white">User Guide</h1>
        <p className="text-gray-400 mt-2 max-w-2xl mx-auto">
          Everything you need to know to upload, protect, and share your neural data with NeuroVault.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <nav className="lg:w-64 flex-shrink-0">
          <div className="lg:sticky lg:top-24 space-y-1">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => {
                  setActiveSection(section.id);
                  document.getElementById(section.id)?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm transition-colors ${
                  activeSection === section.id
                    ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                    : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                }`}
              >
                <span className={activeSection === section.id ? "text-purple-400" : "text-gray-600"}>
                  {section.icon}
                </span>
                <span className="truncate">{section.title}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* Content */}
        <div className="flex-1 space-y-8">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="p-6 rounded-xl bg-gray-900/50 border border-gray-800 scroll-mt-24"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                  {section.icon}
                </div>
                <h2 className="text-xl font-semibold text-white">{section.title}</h2>
              </div>
              <div className="prose prose-invert prose-sm max-w-none">
                {section.content.split("\n\n").map((paragraph, i) => (
                  <div key={i} className="mb-4">
                    {paragraph.split("\n").map((line, j) => {
                      // Bold text
                      const parts = line.split(/(\*\*.*?\*\*)/g);
                      return (
                        <p key={j} className="text-gray-300 text-sm leading-relaxed mb-1">
                          {parts.map((part, k) =>
                            part.startsWith("**") && part.endsWith("**") ? (
                              <strong key={k} className="text-white font-medium">
                                {part.slice(2, -2)}
                              </strong>
                            ) : (
                              <span key={k}>{part}</span>
                            )
                          )}
                        </p>
                      );
                    })}
                  </div>
                ))}
              </div>
            </section>
          ))}

          {/* Quick Start Card */}
          <div className="p-6 rounded-xl bg-gradient-to-br from-purple-500/10 to-cyan-500/10 border border-purple-500/20">
            <h3 className="text-lg font-semibold text-white mb-3">Quick Start</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link href="/" className="flex items-center gap-3 p-3 rounded-lg bg-gray-900/50 border border-gray-800 hover:border-purple-500/30 transition-colors">
                <div className="w-8 h-8 rounded-md bg-purple-500/20 flex items-center justify-center text-purple-400 text-sm font-bold">1</div>
                <div>
                  <p className="text-sm font-medium text-gray-200">Upload Data</p>
                  <p className="text-xs text-gray-500">Encrypt &amp; store EEG files</p>
                </div>
              </Link>
              <Link href="/dashboard" className="flex items-center gap-3 p-3 rounded-lg bg-gray-900/50 border border-gray-800 hover:border-cyan-500/30 transition-colors">
                <div className="w-8 h-8 rounded-md bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm font-bold">2</div>
                <div>
                  <p className="text-sm font-medium text-gray-200">Set Access Rules</p>
                  <p className="text-xs text-gray-500">Control who sees your data</p>
                </div>
              </Link>
              <Link href="/researcher" className="flex items-center gap-3 p-3 rounded-lg bg-gray-900/50 border border-gray-800 hover:border-green-500/30 transition-colors">
                <div className="w-8 h-8 rounded-md bg-green-500/20 flex items-center justify-center text-green-400 text-sm font-bold">3</div>
                <div>
                  <p className="text-sm font-medium text-gray-200">Run FHE Analysis</p>
                  <p className="text-xs text-gray-500">Compute on encrypted data</p>
                </div>
              </Link>
              <Link href="/dashboard" className="flex items-center gap-3 p-3 rounded-lg bg-gray-900/50 border border-gray-800 hover:border-blue-500/30 transition-colors">
                <div className="w-8 h-8 rounded-md bg-blue-500/20 flex items-center justify-center text-blue-400 text-sm font-bold">4</div>
                <div>
                  <p className="text-sm font-medium text-gray-200">Audit Trail</p>
                  <p className="text-xs text-gray-500">Track all access events</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
