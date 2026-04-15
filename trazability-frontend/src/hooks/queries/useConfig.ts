import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';
import { useProgram } from '../../solana/program';
import { getConfigPDA } from '../../solana/pda';

export function useConfig() {
  const { program } = useProgram();
  const [configPDA] = getConfigPDA();

  return useQuery({
    queryKey: queryKeys.config,
    queryFn: async () => {
      if (!program) throw new Error('Program not initialized');
      return program.account.programConfig.fetch(configPDA);
    },
    enabled: !!program,
  });
}
