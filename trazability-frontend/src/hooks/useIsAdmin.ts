import { useMemo } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useConfig } from './queries/useConfig';

export function useIsAdmin() {
  const { publicKey } = useWallet();
  const { data: config } = useConfig();

  return useMemo(() => {
    if (!publicKey || !config) return false;
    return config.authority.equals(publicKey);
  }, [publicKey, config]);
}
