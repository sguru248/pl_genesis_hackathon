# NeuroVault

### Privacy-Preserving Neural Data Sovereignty Platform

> **Your Brain Data, Your Rules.**

NeuroVault is a decentralized platform where BCI/neural data owners can **store**, **control**, and **selectively share** their brain data — while researchers run computations on **fully encrypted** neural data without ever seeing the raw data.

**[Live Demo](https://neurovault-new.netlify.app/)** | Built for **[PL Genesis: Frontiers of Collaboration Hackathon](https://pl-genesis-frontiers-of-collaboration-hackathon.devspot.app/)** | **Track: Fresh Code**

---

![NeuroVault Screenshot](photo/screenshot.png)

---

## The Problem

Brain-Computer Interface (BCI) devices — Neuralink, OpenBCI, Muse, Emotiv — are growing rapidly. Neural data is the **most intimate data** a human can produce: your thoughts, emotions, cognitive patterns, attention, sleep architecture.

Yet today, this data flows straight to **centralized servers** owned by device manufacturers. Users have:
- **No control** over who accesses their brain data
- **No privacy** during analysis — raw data is exposed to researchers
- **No transparency** about how their data is used
- **No infrastructure** designed for neural data privacy

**Neural data deserves the strongest privacy guarantees that exist.**

---

## The Solution

NeuroVault provides **four integrated privacy layers**:

| Layer | Technology | What It Does |
|-------|-----------|-------------|
| **Encrypted Storage** | Storacha + Filecoin | Data encrypted client-side, stored on decentralized networks |
| **Access Control** | Lit Protocol | Users define who can access and under what conditions |
| **Private Computation** | Zama FHE (TFHE) | Researchers compute on encrypted data — never see raw brain data |
| **Consent Audit Trail** | Solidity Smart Contract | Every access event permanently logged on-chain |

---

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                   NeuroVault Web App                      │
│                 (Next.js 16 + React 19)                   │
├────────────────────┬─────────────────────────────────────┤
│   Data Owner UI    │          Researcher Portal           │
│  - Upload EEG      │  - Browse available datasets         │
│  - Set access rules │  - Select FHE computation           │
│  - View audit trail │  - View encrypted results           │
└────────┬───────────┴──────────────┬──────────────────────┘
         │                          │
    ┌────▼────────┐          ┌──────▼──────────┐
    │ Lit Protocol │          │  Zama FHE (TFHE) │
    │ Access Ctrl  │          │ Encrypted Compute │
    └────┬────────┘          └──────┬──────────┘
         │                          │
    ┌────▼──────────────────────────▼──┐
    │     Decentralized Storage         │
    │  Storacha (hot) + Filecoin (cold) │
    └──────────────┬───────────────────┘
                   │
    ┌──────────────▼───────────────────┐
    │   NeuroVaultConsent.sol (EVM)     │
    │  Consent Registry + Audit Trail   │
    └──────────────────────────────────┘
```

---

## Sponsor Integrations

### Zama — Fully Homomorphic Encryption
Enables **computation on encrypted data**. Researchers run statistical analysis (alpha waves, beta power, sleep stages, attention index) on encrypted EEG ciphertexts. They receive only aggregate results — raw neural data is **never decrypted** during computation. 128-bit security guarantee.

### Lit Protocol — Decentralized Access Control
**Condition-based encryption** for neural data. Users define access rules:
- Specific wallet address only
- Verified researcher institutions
- Time-limited access (auto-expires)
- Custom conditions (token staking, NFT holding)

Encryption keys managed by Lit's decentralized node network — no single entity can bypass conditions.

### Storacha — Hot Decentralized Storage
**Content-addressed storage** for encrypted neural files. Every upload receives a unique CID (Content Identifier). Fast retrieval via IPFS gateway. Data is replicated across the decentralized network.

### Filecoin — Archival Storage
**Long-term preservation** via Storacha's Filecoin pinning. Neural data is archived permanently on the Filecoin network, ensuring availability even if individual storage nodes go offline.

---

## Features

### For Data Owners
- Drag-and-drop upload for EEG files (.edf, .bdf, .csv, .eeg, .set, .fif)
- **Client-side encryption** — raw data never leaves your browser unencrypted
- Decentralized storage with content-addressed CIDs
- Granular access control: wallet-gated, time-limited, role-based, custom conditions
- One-click revoke access
- Full consent audit trail with timestamped events
- Wallet connection (MetaMask) or demo mode

### For Researchers
- Browse datasets with access conditions
- 4 FHE computation types:
  - **Alpha Wave Analysis** — 8-13 Hz band power, peak frequency, dominant channel
  - **Beta Power Spectrum** — 13-30 Hz distribution across brain regions
  - **Sleep Stage Classification** — N1/N2/N3/REM percentages, sleep efficiency
  - **Attention Index** — Theta/Beta ratio, focus duration, alertness level
- Computation progress visualization (Lit verify → Storacha load → Zama FHE → results)
- Structured results table with privacy guarantee
- Full computation history

### Smart Contract (NeuroVaultConsent.sol)
- Register data uploads with CID and integrity hash
- Grant/revoke access with conditions and expiry
- Record all FHE computation events on-chain
- Query active access status for any address
- Immutable audit trail

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | Next.js + React + TailwindCSS | 16.2.1 / 19.2.4 / 4.x |
| Wallet | MetaMask / EVM (ethers.js) | 6.x |
| Encrypted Computation | Zama TFHE | 0.8.1 |
| Access Control | Lit Protocol SDK | 7.x / 9.x |
| Hot Storage | Storacha (w3up-client) | 17.x |
| Archival Storage | Filecoin (via Storacha) | — |
| Smart Contracts | Solidity | 0.8.24 |

---

## Getting Started

### Live Demo

**https://neurovault-new.netlify.app/**

No installation needed — try it directly in your browser.

### Local Development

#### Prerequisites
- Node.js 20+
- npm 9+
- MetaMask browser extension (optional — demo mode available)

### Installation

```bash
git clone https://github.com/sguru248/pl_genesis_hackathon.git
cd pl_genesis_hackathon
npm install
```

### Run Development Server

```bash
npm run dev
```

Open **http://localhost:3000**

### Build for Production

```bash
npm run build
npm start
```

---

## Pages

| Page | Route | Description |
|------|-------|-------------|
| **Upload** | `/` | Upload & encrypt neural data, view vault |
| **Dashboard** | `/dashboard` | Stats, data inventory, access management, audit trail |
| **Researcher** | `/researcher` | Run FHE computations on encrypted datasets |
| **Guide** | `/guide` | Interactive user guide with step-by-step walkthrough |

---

## Demo Walkthrough

1. Open http://localhost:3000
2. Click **Connect Wallet** → choose **Demo Mode** (or MetaMask)
3. Download sample EEG: http://localhost:3000/samples/sample_eeg.csv
4. **Drag the CSV** onto the upload area → watch encryption + Storacha upload
5. Click **Manage Access** → add a condition (e.g., Specific Wallet → any address)
6. Navigate to **Researcher** tab
7. Select your dataset → choose **Alpha Wave Analysis** → click **Run**
8. Watch the FHE pipeline execute → view encrypted computation results
9. Check **Dashboard** → see the full audit trail

---

## Project Structure

```
neurovault/
├── contracts/
│   └── NeuroVaultConsent.sol        # On-chain consent registry
├── public/
│   └── samples/
│       └── sample_eeg.csv           # Sample 8-channel EEG data
├── src/
│   ├── app/
│   │   ├── layout.tsx               # Root layout with navbar + footer
│   │   ├── page.tsx                 # Home — upload + vault
│   │   ├── globals.css              # Global styles
│   │   ├── dashboard/page.tsx       # Dashboard — manage + audit
│   │   ├── researcher/page.tsx      # Researcher — FHE computation
│   │   └── guide/page.tsx           # User guide
│   ├── components/
│   │   ├── Navbar.tsx               # Navigation with active state
│   │   ├── WalletButton.tsx         # MetaMask / demo wallet selector
│   │   ├── FileUpload.tsx           # Drag-drop with Lit encryption + Storacha
│   │   ├── FileList.tsx             # Neural data inventory
│   │   └── AccessControlModal.tsx   # Lit Protocol access conditions
│   └── lib/
│       ├── storacha.ts              # Storacha/Filecoin storage integration
│       ├── lit-protocol.ts          # Lit Protocol encryption + access control
│       ├── zama-fhe.ts              # Zama FHE computation engine
│       ├── wallet.ts                # EVM wallet connection
│       ├── eeg-utils.ts             # EEG data parsing + generation
│       ├── store.ts                 # Persistent state (localStorage)
│       └── types.ts                 # TypeScript interfaces
└── package.json
```

---

## How It Works

### Upload Flow
```
User drops EEG file
    → Encrypted client-side (Lit Protocol, AES-256-GCM)
    → Uploaded to Storacha (content-addressed, hot storage)
    → Pinned to Filecoin (archival)
    → CID + metadata recorded
    → Appears in vault with encryption badge
```

### Access Control Flow
```
Owner sets conditions (wallet, time, role, custom)
    → Lit Protocol encrypts symmetric key with conditions
    → Only users meeting ALL conditions get decryption key
    → Owner can revoke instantly
    → All changes logged in audit trail
```

### FHE Computation Flow
```
Researcher selects dataset + computation type
    → Access conditions verified (Lit Protocol)
    → Encrypted data loaded (Storacha)
    → Zama TFHE context initialized
    → Homomorphic operations on ciphertexts
    → Only aggregate result decrypted
    → Raw neural data NEVER exposed (128-bit security)
```

---

## Why Neural Data Privacy Matters

| Concern | Reality |
|---------|---------|
| **Intimacy** | Neural data reveals thoughts, emotions, cognitive state — more personal than any other data |
| **Growth** | BCI market growing 15%+ annually — millions of users generating brain data |
| **No Infrastructure** | Zero privacy-first platforms exist for neural data today |
| **Regulation Gap** | Current data privacy laws don't adequately cover neural data |
| **Irreversible** | Unlike passwords, you can't change your brain patterns if they're exposed |

NeuroVault provides the missing infrastructure layer.

---

## Privacy Guarantees

| Feature | Guarantee |
|---------|-----------|
| Client-side encryption | Raw data never leaves browser unencrypted |
| Lit Protocol | No single entity can bypass access conditions |
| Zama FHE | 128-bit security, computation runs on ciphertexts only |
| Decentralized storage | No single company controls your data |
| Smart contract audit | Immutable, transparent access log |

---

## Future Roadmap

- Deploy smart contract to EVM testnet (Sepolia)
- Real-time EEG waveform visualization
- Multi-party FHE computation (multiple datasets)
- Neural data marketplace with token incentives
- Integration with commercial BCI devices (Muse, OpenBCI SDK)
- Mobile companion app
- DAO governance for research data access policies

---

## Built With

| | |
|---|---|
| **Hackathon** | [PL Genesis: Frontiers of Collaboration](https://pl-genesis-frontiers-of-collaboration-hackathon.devspot.app/) |
| **Track** | Fresh Code |
| **Focus Areas** | Neurotech/BCI + Web3/Privacy |
| **Sponsors Used** | Zama, Lit Protocol, Storacha, Filecoin |

---

## License

MIT

---

**Powered by [Zama FHE](https://www.zama.ai/) | [Lit Protocol](https://litprotocol.com/) | [Storacha](https://storacha.network/) | [Filecoin](https://filecoin.io/)**
