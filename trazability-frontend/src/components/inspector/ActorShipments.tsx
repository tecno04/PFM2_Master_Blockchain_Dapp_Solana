import { useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import RenderShipmentCards from '../shipments/RenderShipmentCards';

interface ActorShipmentsProps {
  actorWallet: string;
  actorRole: string;
}

export default function ActorShipments({ actorWallet, actorRole }: ActorShipmentsProps) {
  const pubkey = useMemo(() => new PublicKey(actorWallet), [actorWallet]);

  const filterField = actorRole === 'sender' ? 'sender' 
  : actorRole === 'carrier' ? 'carrier' 
  : actorRole === 'hub' ? 'hub'
  : 'sender'
  
  return (
    <div>
      <h3 className="text-sm font-medium text-gray-300 mb-3">
        Envios del actor
      </h3>
      <RenderShipmentCards walletFilter={pubkey} filterField={filterField} />
    </div>
  );
}
