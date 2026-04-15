import type { AnchorProvider } from '@coral-xyz/anchor';
import type { Transaction, Commitment } from '@solana/web3.js';

export async function sendAndConfirmTx(
  provider: AnchorProvider,
  transaction: Transaction,
  commitment: Commitment = 'confirmed',
): Promise<string> {
  const { connection, wallet } = provider;

  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash(commitment);

  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;

  const signed = await wallet.signTransaction(transaction);

  const signature = await connection.sendRawTransaction(signed.serialize(), {
    skipPreflight: false,
    preflightCommitment: commitment,
  });

  try {
    await connection.confirmTransaction(
      { signature, blockhash, lastValidBlockHeight },
      commitment,
    );
  } catch (error) {
    if (error instanceof Error && error.message.includes('block height exceeded')) {
      const status = await connection.getSignatureStatus(signature);
      const confirmationStatus = status.value?.confirmationStatus;

      if (confirmationStatus === 'confirmed' || confirmationStatus === 'finalized') {
        return signature;
      }
    }
    throw error;
  }

  return signature;
}
