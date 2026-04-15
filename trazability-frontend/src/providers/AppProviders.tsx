import { type ReactNode } from 'react';
import QueryProvider from './QueryProvider';
import SolanaProvider from './SolanaProvider';

interface AppProvidersProps {
  children: ReactNode;
}

export default function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      <SolanaProvider>
        {children}
      </SolanaProvider>
    </QueryProvider>
  );
}
