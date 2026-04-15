import { Program, AnchorProvider } from '@coral-xyz/anchor';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { useMemo } from 'react';
import idl from './idl/trazability_sol.json';
import type { TrazabilitySol } from './idl/trazability_sol';
import type { Wallet } from '../interfaces';

export function getProgram(provider: AnchorProvider): Program<TrazabilitySol> {
  return new Program<TrazabilitySol>(idl as unknown as TrazabilitySol, provider);
}

export function useProgram() {
  const { connection } = useConnection();
  const wallet = useWallet();

  const provider = useMemo(() => {
    if (!wallet.publicKey || !wallet.signTransaction) return null;
    return new AnchorProvider(connection, wallet as Wallet, {
      commitment: 'confirmed',
      preflightCommitment: 'confirmed',
    });
  }, [connection, wallet]);

  const program = useMemo(() => {
    if (!provider) return null;
    return getProgram(provider);
  }, [provider]);

  return { program, provider };
}
