import { getEnumKey, ACTOR_ROLE_LABELS } from '../../lib/formatters';

const ROLE_COLORS: Record<string, string> = {
  sender: 'bg-blue-900 text-blue-300',
  carrier: 'bg-yellow-900 text-yellow-300',
  hub: 'bg-purple-900 text-purple-300',
  recipient: 'bg-green-900 text-green-300',
  inspector: 'bg-gray-700 text-gray-300',
};

interface RoleBadgeProps {
  role: Record<string, unknown>;
}

export default function RoleBadge({ role }: RoleBadgeProps) {
  const key = getEnumKey(role);
  const label = ACTOR_ROLE_LABELS[key] ?? key;
  const color = ROLE_COLORS[key] ?? 'bg-gray-700 text-gray-300';

  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${color}`}>
      {label}
    </span>
  );
}
