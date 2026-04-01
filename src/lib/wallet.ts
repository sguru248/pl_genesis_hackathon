/**
 * Wallet Connection — MetaMask / EVM Wallet Integration
 *
 * Provides Web3 wallet connection for identity and signing.
 * Used for Lit Protocol access conditions and smart contract interactions.
 */

export interface WalletState {
  connected: boolean;
  address: string | null;
  chainId: number | null;
  balance: string | null;
  mode: "metamask" | "demo";
}

let walletState: WalletState = {
  connected: false,
  address: null,
  chainId: null,
  balance: null,
  mode: "demo",
};

let listeners: ((state: WalletState) => void)[] = [];

function notify() {
  listeners.forEach((fn) => fn({ ...walletState }));
}

export function onWalletChange(fn: (state: WalletState) => void) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}

export function getWalletState(): WalletState {
  return { ...walletState };
}

/**
 * Find the MetaMask provider specifically.
 * Handles cases where multiple wallet extensions inject providers.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getMetaMaskProvider(): any | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ethereum = (window as any).ethereum;
  if (!ethereum) return null;

  // If MetaMask is the only provider
  if (ethereum.isMetaMask && !ethereum.providers) {
    return ethereum;
  }

  // Multiple providers — find MetaMask specifically
  if (ethereum.providers?.length) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const metamask = ethereum.providers.find((p: any) => p.isMetaMask);
    return metamask || null;
  }

  // Fallback: try the default provider
  if (ethereum.isMetaMask) {
    return ethereum;
  }

  return null;
}

/**
 * Connect using demo/simulated wallet (no extension needed).
 */
export function connectDemoWallet(): WalletState {
  const randomAddr = "0x" + crypto.getRandomValues(new Uint8Array(20))
    .reduce((s, b) => s + b.toString(16).padStart(2, "0"), "");

  walletState = {
    connected: true,
    address: randomAddr,
    chainId: 1,
    balance: (1 + Math.random() * 4).toFixed(4),
    mode: "demo",
  };
  notify();
  return walletState;
}

/**
 * Connect to MetaMask wallet.
 */
export async function connectMetaMask(): Promise<WalletState> {
  const provider = getMetaMaskProvider();

  if (!provider) {
    console.warn("MetaMask not found, using demo mode");
    return connectDemoWallet();
  }

  try {
    // Request account access
    const accounts: string[] = await provider.request({
      method: "eth_requestAccounts",
    });

    if (!accounts || accounts.length === 0) {
      throw new Error("No accounts returned");
    }

    let chainId = 1;
    let balance = "0.0000";

    try {
      const chainHex: string = await provider.request({ method: "eth_chainId" });
      chainId = parseInt(chainHex, 16);
    } catch {
      // Chain ID fetch failed, use default
    }

    try {
      const balHex: string = await provider.request({
        method: "eth_getBalance",
        params: [accounts[0], "latest"],
      });
      balance = (parseInt(balHex, 16) / 1e18).toFixed(4);
    } catch {
      // Balance fetch failed, use default
    }

    walletState = {
      connected: true,
      address: accounts[0],
      chainId,
      balance,
      mode: "metamask",
    };

    // Listen for changes
    try {
      provider.on("accountsChanged", (accs: string[]) => {
        if (accs.length === 0) {
          disconnectWallet();
        } else {
          walletState = { ...walletState, address: accs[0] };
          notify();
        }
      });

      provider.on("chainChanged", (cId: string) => {
        walletState = { ...walletState, chainId: parseInt(cId, 16) };
        notify();
      });
    } catch {
      // Event listeners not supported, ignore
    }

    notify();
    return walletState;
  } catch (err) {
    console.warn("MetaMask connection failed:", err);
    // Fall back to demo mode on any error
    return connectDemoWallet();
  }
}

export function disconnectWallet() {
  walletState = {
    connected: false,
    address: null,
    chainId: null,
    balance: null,
    mode: "demo",
  };
  notify();
}

/**
 * Shorten an address for display: 0x1234...5678
 */
export function shortenAddress(address: string): string {
  if (address.length < 12) return address;
  return address.slice(0, 6) + "..." + address.slice(-4);
}
