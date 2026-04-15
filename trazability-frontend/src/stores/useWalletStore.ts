import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WalletState {
  walletPublicKey: string | null;
  hasPermission: boolean;
  network: 'localnet' | 'devnet' | 'mainnet-beta' | null;
  isAdmin: boolean;

  setWallet: (pubkey: string | null) => void;
  setPermission: (granted: boolean) => void;
  setNetwork: (network: WalletState['network']) => void;
  setIsAdmin: (isAdmin: boolean) => void;
  reset: () => void;
}

const initialState = {
  walletPublicKey: null,
  hasPermission: false,
  network: null,
  isAdmin: false,
};

export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      ...initialState,
      setWallet: (pubkey) => set({ walletPublicKey: pubkey }),
      setPermission: (granted) => set({ hasPermission: granted }),
      setNetwork: (network) => set({ network }),
      setIsAdmin: (isAdmin) => set({ isAdmin }),
      reset: () => set(initialState),
    }),
    { name: 'wallet-store' },
  ),
);
