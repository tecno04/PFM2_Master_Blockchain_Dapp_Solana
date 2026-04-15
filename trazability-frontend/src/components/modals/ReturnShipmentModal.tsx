import { useSearchParams } from 'react-router';
import ActionModal from './ActionModal';
import { useUpdateShipmentStatus } from '../../hooks/mutations/useUpdateShipmentStatus';
import type { ShipmentStatus } from '../../interfaces';

interface ReturnShipmentModalProps {
  shipmentId: number;
  productId: number;
}

export default function ReturnShipmentModal({ shipmentId, productId }: ReturnShipmentModalProps) {
  const [, setSearchParams] = useSearchParams();
  const { mutate, isPending, error } = useUpdateShipmentStatus();

  const handleConfirm = () => {
    const returnedStatus: ShipmentStatus = { returned: {} };
    mutate(
      { shipmentId, productId, newStatus: returnedStatus, action: 'status_changed', details: 'Devolucion solicitada por destinatario', actorRole: 'recipient' },
      { onSuccess: () => setSearchParams({}) },
    );
  };

  return (
    <ActionModal title="Retornar Envio">
      <p className="text-gray-400 text-sm">
        El envio sera marcado como Devuelto y podra reiniciar el ciclo de transito.
      </p>
      {error && <p className="text-red-400 text-sm">{error instanceof Error ? error.message : 'Error desconocido'}</p>}
      <button
        onClick={handleConfirm}
        disabled={isPending}
        className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-600 text-white py-2 rounded text-sm"
      >
        {isPending ? 'Procesando...' : 'Confirmar Devolucion'}
      </button>
    </ActionModal>
  );
}
