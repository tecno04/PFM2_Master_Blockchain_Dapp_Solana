import { PublicKey } from '@solana/web3.js';

export const PROGRAM_ID = new PublicKey('6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU');

export const SEEDS = {
  CONFIG: 'config',
  ACTOR: 'actor',
  SHIPMENT: 'shipment',
  PRODUCT: 'product',
  TRACE: 'trace',
  CHECKPOINT: 'checkpoint',
  INCIDENT: 'incident',
  GEO: 'geo',
} as const;

export const CANONICAL_URLS: Record<string, string> = {
  devnet: 'https://api.devnet.solana.com',
  'mainnet-beta': 'https://api.mainnet-beta.solana.com',
};

export const EXPECTED_NETWORK = import.meta.env.VITE_SOLANA_NETWORK || 'localnet';
export const RPC_URL = import.meta.env.VITE_RPC_URL || CANONICAL_URLS[EXPECTED_NETWORK] || 'http://127.0.0.1:8899';

/**
 * Validates that the configured RPC URL is valid for the expected network.
 * - localnet: must be http://127.0.0.1:8899 or an ngrok URL (*.ngrok-free.dev / *.ngrok.io)
 * - devnet: must be https://api.devnet.solana.com
 * - mainnet-beta: must be https://api.mainnet-beta.solana.com
 */
export function isRpcUrlValidForNetwork(network: string, url: string): boolean {
  if (network === 'localnet') {
    const normalized = url.replace(/\/+$/, '');
    const isLocalhost = normalized === 'http://127.0.0.1:8899';
    const isNgrok = /^https:\/\/[a-z0-9-]+\.ngrok(-free)?\.dev(\/.*)?$/i.test(url)
      || /^https:\/\/[a-z0-9-]+\.ngrok\.io(\/.*)?$/i.test(url);
    return isLocalhost || isNgrok;
  }

  const canonical = CANONICAL_URLS[network];
  if (!canonical) return false;

  return url.replace(/\/+$/, '') === canonical;
}
