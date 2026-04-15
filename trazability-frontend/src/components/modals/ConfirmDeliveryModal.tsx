import { useSearchParams } from 'react-router';
import ActionModal from './ActionModal';
import { useConfirmDelivery } from '../../hooks/mutations/useConfirmDelivery';

interface ConfirmDeliveryModalProps {
  shipmentId: number;
}

export default function ConfirmDeliveryModal({ shipmentId }: ConfirmDeliveryModalProps) {
  const [, setSearchParams] = useSearchParams();
  const { mutate, isPending, error } = useConfirmDelivery();

  const handleConfirm = () => {
    mutate(
      { shipmentId },
      { onSuccess: () => setSearchParams({}) },
    );
  };

  return (
    <ActionModal title="Confirmar Entrega">
      <p className="text-gray-400 text-sm">
        Se confirmara la entrega del envio. El producto quedara marcado como entregado.
      </p>
      {error && <p className="text-red-400 text-sm">{error instanceof Error ? error.message : 'Error desconocido'}</p>}
      <button
        onClick={handleConfirm}
        disabled={isPending}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white py-2 rounded text-sm"
      >
        {isPending ? 'Procesando...' : 'Confirmar Entrega'}
      </button>
    </ActionModal>
  );
}
