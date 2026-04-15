import { useState } from 'react';
import { useSearchParams } from 'react-router';
import ActionModal from './ActionModal';
import { useUpdateShipmentStatus } from '../../hooks/mutations/useUpdateShipmentStatus';
import { getAvailableTransitions, canRoleChangeToStatus } from '../../lib/status-rules';
import { SHIPMENT_STATUS_LABELS, getEnumKey } from '../../lib/formatters';
import type { ShipmentStatus } from '../../interfaces';

interface ChangeStatusModalProps {
  shipmentId: number;
  productId: number;
  currentStatus: Record<string, unknown>;
  role: string | null;
  isAdmin: boolean;
}

export default function ChangeStatusModal({ shipmentId, productId, currentStatus, role, isAdmin }: ChangeStatusModalProps) {
  const [, setSearchParams] = useSearchParams();
  const { mutate, isPending, error } = useUpdateShipmentStatus();

  const statusKey = getEnumKey(currentStatus);
  const available = getAvailableTransitions(statusKey).filter(
    (s) => isAdmin || (role && canRoleChangeToStatus(role, s)),
  );

  const [selected, setSelected] = useState(available[0] ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;

    const statusObj = { [selected]: {} } as unknown as ShipmentStatus;
    mutate(
      { shipmentId, productId, newStatus: statusObj, action: 'status_changed', details: '', actorRole: role ?? '' },
      { onSuccess: () => setSearchParams({}) },
    );
  };

  return (
    <ActionModal title="Cambiar Estado">
      <form onSubmit={handleSubmit} className="space-y-4">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm"
        >
          {available.map((s) => (
            <option key={s} value={s}>{SHIPMENT_STATUS_LABELS[s] ?? s}</option>
          ))}
        </select>
        {error && <p className="text-red-400 text-sm">{error instanceof Error ? error.message : 'Error desconocido'}</p>}
        <button
          type="submit"
          disabled={isPending || !selected}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 text-white py-2 rounded text-sm"
        >
          {isPending ? 'Procesando...' : 'Cambiar Estado'}
        </button>
      </form>
    </ActionModal>
  );
}
