import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { getWallets } from '@wallet-standard/app';
import type { Wallet, WalletAccount } from '@wallet-standard/base';
import { StandardEvents, type StandardEventsFeature } from '@wallet-standard/features';
import { SOLANA_CHAINS } from '@solana/wallet-standard-chains';
import {
  EXPECTED_NETWORK,
  RPC_URL,
  PROGRAM_ID,
  isRpcUrlValidForNetwork,
} from '../solana/constants';

const POLL_INTERVAL = 3_000;

function findStandardWallet(walletName: string): Wallet | null {
  const { get } = getWallets();
  return get().find((w) => w.name === walletName) ?? null;
}

function accountsHaveSolanaChain(accounts: readonly WalletAccount[]): boolean {
  if (accounts.length === 0) return false;
  return accounts.some((acc) =>
    acc.chains.some((chain) => (SOLANA_CHAINS as readonly string[]).includes(chain)),
  );
}

function checkWalletOnSolana(walletName: string): boolean {
  const stdWallet = findStandardWallet(walletName);
  if (!stdWallet) return true; // legacy adapter — can't verify, assume ok
  return accountsHaveSolanaChain(stdWallet.accounts);
}

export function useNetworkValidation() {
  const { connection } = useConnection();
  const { publicKey, wallet } = useWallet();
  const [walletOnSolana, setWalletOnSolana] = useState<boolean | null>(null);

  const rpcConfigValid = useMemo(
    () => isRpcUrlValidForNetwork(EXPECTED_NETWORK, RPC_URL),
    [],
  );

  const walletName = wallet?.adapter.name ?? null;
  const hasWallet = !!publicKey && !!walletName;

  // Reset to null when wallet disconnects (derived, no effect needed)
  const effectiveWalletOnSolana = hasWallet ? walletOnSolana : null;

  useEffect(() => {
    if (!hasWallet) return;

    function check() {
      setWalletOnSolana(checkWalletOnSolana(walletName!));
    }

    // Initial check
    check();

    // Polling: covers all wallets regardless of event support
    const interval = setInterval(check, POLL_INTERVAL);

    // Event listener: instant reaction for wallets that support it
    const stdWallet = findStandardWallet(walletName!);
    let offEvent: (() => void) | undefined;
    if (stdWallet && StandardEvents in stdWallet.features) {
      const eventsFeature = stdWallet.features[StandardEvents] as StandardEventsFeature['standard:events'];
      offEvent = eventsFeature.on('change', check);
    }

    return () => {
      clearInterval(interval);
      offEvent?.();
    };
  }, [hasWallet, walletName]);

  // Check if program is deployed
  const { data: programDeployed, isLoading: isProgramCheckLoading } = useQuery({
    queryKey: ['program-check', EXPECTED_NETWORK, RPC_URL],
    queryFn: async () => {
      try {
        const accountInfo = await connection.getAccountInfo(PROGRAM_ID);
        return accountInfo !== null && accountInfo.executable;
      } catch {
        return false;
      }
    },
    enabled: rpcConfigValid && effectiveWalletOnSolana === true && !!publicKey,
    staleTime: 30_000,
    retry: 1,
  });

  const isProgramAvailable = programDeployed === true;

  return {
    expectedNetwork: EXPECTED_NETWORK,
    rpcUrl: RPC_URL,
    isCorrectNetwork: rpcConfigValid,
    isWalletOnSolana: effectiveWalletOnSolana,
    isProgramAvailable,
    isProgramCheckLoading,
    isOperational: rpcConfigValid && effectiveWalletOnSolana === true && isProgramAvailable,
  };
}
