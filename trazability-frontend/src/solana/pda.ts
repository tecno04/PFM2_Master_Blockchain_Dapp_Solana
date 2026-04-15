import { PublicKey } from '@solana/web3.js';
import { BN } from '@coral-xyz/anchor';
import { PROGRAM_ID, SEEDS } from './constants';

function toLeBytes(value: BN): Buffer {
  return value.toArrayLike(Buffer, 'le', 8);
}

export function getConfigPDA(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.CONFIG)],
    PROGRAM_ID,
  );
}

export function getActorPDA(wallet: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.ACTOR), wallet.toBuffer()],
    PROGRAM_ID,
  );
}

export function getShipmentPDA(shipmentId: BN): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.SHIPMENT), toLeBytes(shipmentId)],
    PROGRAM_ID,
  );
}

export function getProductPDA(productId: BN): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.PRODUCT), toLeBytes(productId)],
    PROGRAM_ID,
  );
}

export function getTraceRecordPDA(shipmentId: BN, traceId: BN): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.TRACE), toLeBytes(shipmentId), toLeBytes(traceId)],
    PROGRAM_ID,
  );
}

export function getCheckpointPDA(shipmentId: BN, checkpointId: BN): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.CHECKPOINT), toLeBytes(shipmentId), toLeBytes(checkpointId)],
    PROGRAM_ID,
  );
}

export function getIncidentPDA(shipmentId: BN, incidentId: BN): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.INCIDENT), toLeBytes(shipmentId), toLeBytes(incidentId)],
    PROGRAM_ID,
  );
}

export function getGeoLocationPDA(shipmentId: BN, geoId: BN): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.GEO), toLeBytes(shipmentId), toLeBytes(geoId)],
    PROGRAM_ID,
  );
}
