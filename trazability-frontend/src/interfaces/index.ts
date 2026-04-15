import type { PublicKey, Transaction, VersionedTransaction } from '@solana/web3.js';

export interface Wallet {
  publicKey: PublicKey;
  signTransaction<T extends Transaction | VersionedTransaction>(tx: T): Promise<T>;
  signAllTransactions<T extends Transaction | VersionedTransaction>(txs: T[]): Promise<T[]>;
}

// Anchor 0.32.1 enum types - passed as { variantName: {} }
export type AnchorEnum<T extends string> = { [K in T]: Record<string, never> };

export type ActorRole = AnchorEnum<'sender'> | AnchorEnum<'carrier'> | AnchorEnum<'hub'> | AnchorEnum<'recipient'> | AnchorEnum<'inspector'>;

export type ShipmentStatus =
  | AnchorEnum<'created'>
  | AnchorEnum<'inTransit'>
  | AnchorEnum<'hubIn'>
  | AnchorEnum<'pending'>
  | AnchorEnum<'hubOut'>
  | AnchorEnum<'deliveryAttempt'>
  | AnchorEnum<'delivered'>
  | AnchorEnum<'returned'>
  | AnchorEnum<'cancelled'>;

export type CheckpointType =
  | AnchorEnum<'pickup'>
  | AnchorEnum<'hubIn'>
  | AnchorEnum<'hubOut'>
  | AnchorEnum<'transit'>
  | AnchorEnum<'deliveryAttempt'>
  | AnchorEnum<'delivered'>
  | AnchorEnum<'sensorData'>;

export type IncidentType =
  | AnchorEnum<'delay'>
  | AnchorEnum<'damage'>
  | AnchorEnum<'lost'>
  | AnchorEnum<'tempViolation'>
  | AnchorEnum<'unauthorized'>;

// Product API types
export interface ProductPayload {
  productId: number;
  name: string;
  price: number;
  description: string;
  quantity: number;
  sku: number;
  purchaseDate: number;
  isIot: boolean;
  wallet: string;
  adminWallet: string;
}

export interface CreateProductResponse {
  status: number;
  message: string;
}

export interface BulkEnqueueResponse {
  status: number;
  message: string;
  enqueuedCount: number;
  jobs: { jobId: string; productName: string }[];
}
