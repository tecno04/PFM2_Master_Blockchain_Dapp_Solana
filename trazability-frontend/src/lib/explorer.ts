import { RPC_URL } from '../solana/constants';

const EXPLORER_BASE = 'https://explorer.solana.com';

function getClusterParam(network: string): string {
  const encodedRpcUrl = encodeURIComponent(RPC_URL);

  switch (network) {
    case 'mainnet-beta':
      return '?cluster=mainnet-beta';
    case 'devnet':
      return '?cluster=devnet';
    case 'localnet':
      return `?cluster=custom&customUrl=${encodedRpcUrl}`;
    default:
      return `?cluster=custom&customUrl=${encodedRpcUrl}`;
  }
}

export function getExplorerUrl(txSignature: string, network: string): string {
  return `${EXPLORER_BASE}/address/${txSignature}${getClusterParam(network)}`;
}

export function getAccountExplorerUrl(address: string, network: string): string {
  return `${EXPLORER_BASE}/address/${address}${getClusterParam(network)}`;
}
