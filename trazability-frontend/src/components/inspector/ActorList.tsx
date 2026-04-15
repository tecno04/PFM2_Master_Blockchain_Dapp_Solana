import { useActors } from '../../hooks/queries/useActors';
import RoleBadge from '../common/RoleBadge';
import TruncatedWallet from '../common/TruncatedWallet';
import LoadingSpinner from '../common/LoadingSpinner';
import EmptyState from '../common/EmptyState';
import { getEnumKey, ACTOR_STATUS_LABELS } from '../../lib/formatters';

interface ActorListProps {
  role: string;
  onSelectActor?: (wallet: string) => void;
}

export default function ActorList({ role, onSelectActor }: ActorListProps) {
  const { data: actors, isLoading } = useActors({ role, status: 'approved' });

  if (isLoading) return <LoadingSpinner size="sm" />;
  if (!actors || actors.length === 0) return <EmptyState message={`No hay actores con rol ${role}.`} />;

  return (
    <div className="space-y-2">
      {actors.map((a) => (
        <div
          key={a.publicKey.toBase58()}
          className="bg-gray-900 border border-gray-800 rounded-lg p-3 flex items-center justify-between hover:border-gray-600 transition-colors cursor-pointer"
          onClick={() => onSelectActor?.(a.account.wallet.toBase58())}
        >
          <div className="space-y-1">
            <p className="text-sm text-white">
              {a.account.firstName} {a.account.lastName}
            </p>
            <TruncatedWallet wallet={a.account.wallet.toBase58()} />
            <p className="text-xs text-gray-500">{a.account.cuit}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <RoleBadge role={a.account.role} />
            <span className="text-xs text-gray-500">
              {ACTOR_STATUS_LABELS[getEnumKey(a.account.status)] ?? getEnumKey(a.account.status)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
