import { getEnumKey, SHIPMENT_STATUS_LABELS } from '../../lib/formatters';

const STATUS_COLORS: Record<string, string> = {
  created: 'bg-blue-900 text-blue-300',
  inTransit: 'bg-yellow-900 text-yellow-300',
  hubIn: 'bg-purple-900 text-purple-300',
  pending: 'bg-orange-900 text-orange-300',
  hubOut: 'bg-purple-900 text-purple-300',
  deliveryAttempt: 'bg-cyan-900 text-cyan-300',
  delivered: 'bg-green-900 text-green-300',
  returned: 'bg-red-900 text-red-300',
  cancelled: 'bg-gray-700 text-gray-300',
};

interface StatusBadgeProps {
  status: Record<string, unknown>;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const key = getEnumKey(status);
  const label = SHIPMENT_STATUS_LABELS[key] ?? key;
  const color = STATUS_COLORS[key] ?? 'bg-gray-700 text-gray-300';

  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${color}`}>
      {label}
    </span>
  );
}
