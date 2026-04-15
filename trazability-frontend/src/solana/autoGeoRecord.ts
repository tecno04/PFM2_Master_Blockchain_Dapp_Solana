import type { Program, AnchorProvider } from '@coral-xyz/anchor';
import { BN } from '@coral-xyz/anchor';
import type { PublicKey } from '@solana/web3.js';
import type { TrazabilitySol } from './idl/trazability_sol';
import { getShipmentPDA } from './pda';
import { sendAndConfirmTx } from './sendTransaction';
import { MOCK_LOCATIONS, DEFAULT_ROLE_LOCATIONS, toOnChainCoord } from '../lib/mock-locations';

export async function autoGeoRecord(
  program: Program<TrazabilitySol>,
  provider: AnchorProvider,
  publicKey: PublicKey,
  shipmentId: number,
  role: string,
): Promise<void> {
  const locKey = DEFAULT_ROLE_LOCATIONS[role];
  if (!locKey) return;

  const loc = MOCK_LOCATIONS[locKey];
  if (!loc) return;

  const [shipmentPDA] = getShipmentPDA(new BN(shipmentId));

  const tx = await program.methods
    .recordGeoLocation(
      new BN(toOnChainCoord(loc.lat)),
      new BN(toOnChainCoord(loc.lng)),
    )
    .accounts({
      actorSigner: publicKey,
      shipment: shipmentPDA,
    })
    .transaction();

  await sendAndConfirmTx(provider, tx);
}
