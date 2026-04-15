import { useSearchParams } from 'react-router';
import ActionModal from './ActionModal';
import { useCancelShipment } from '../../hooks/mutations/useCancelShipment';

interface CancelShipmentModalProps {
  shipmentId: number;
}

export default function CancelShipmentModal({ shipmentId }: CancelShipmentModalProps) {
  const [, setSearchParams] = useSearchParams();
  const { mutate, isPending, error } = useCancelShipment();

  const handleConfirm = () => {
    mutate(
      { shipmentId },
      { onSuccess: () => setSearchParams({}) },
    );
  };

  return (
    <ActionModal title="Cancelar Envio">
      <p className="text-gray-400 text-sm">
        Esta accion es irreversible. El envio quedara en estado Cancelado.
      </p>
      {error && <p className="text-red-400 text-sm">{error instanceof Error ? error.message : 'Error desconocido'}</p>}
      <button
        onClick={handleConfirm}
        disabled={isPending}
        className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white py-2 rounded text-sm"
      >
        {isPending ? 'Procesando...' : 'Confirmar Cancelacion'}
      </button>
    </ActionModal>
  );
}
