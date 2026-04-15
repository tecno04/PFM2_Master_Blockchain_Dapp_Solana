import { useActors } from '../../hooks/queries/useActors';
import { useApproveRole } from '../../hooks/mutations/useApproveRole';
import { useRejectRole } from '../../hooks/mutations/useRejectRole';
import { getEnumLabel, ACTOR_ROLE_LABELS, truncateWallet } from '../../lib/formatters';
import LoadingSpinner from '../common/LoadingSpinner';

export default function RoleRequestsTable() {
  const { data: pendingActors = [], isLoading } = useActors({ status: 'pending' });
  const { mutate: approve, isPending: approving, variables: approveVars } = useApproveRole();
  const { mutate: reject, isPending: rejecting, variables: rejectVars } = useRejectRole();

  if (isLoading) return <LoadingSpinner />;

  if (pendingActors.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 text-center">
        <p className="text-gray-500 text-sm">No hay solicitudes pendientes.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 text-gray-400 text-xs">
              <th className="text-left px-4 py-3">Nombre</th>
              <th className="text-left px-4 py-3">CUIT</th>
              <th className="text-left px-4 py-3">Rol</th>
              <th className="text-left px-4 py-3">Wallet</th>
              <th className="text-left px-4 py-3">Telefono</th>
              <th className="text-right px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pendingActors.map((actor) => {
              const wallet = actor.account.wallet.toBase58();
              return (
                <tr key={wallet} className="border-b border-gray-800 last:border-0">
                  <td className="px-4 py-3 text-white">
                    {actor.account.firstName} {actor.account.lastName}
                  </td>
                  <td className="px-4 py-3 text-gray-300">{actor.account.cuit}</td>
                  <td className="px-4 py-3">
                    <span className="bg-indigo-900 text-indigo-300 px-2 py-0.5 rounded text-xs">
                      {getEnumLabel(actor.account.role, ACTOR_ROLE_LABELS)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">
                    {truncateWallet(wallet)}
                  </td>
                  <td className="px-4 py-3 text-gray-300">{actor.account.phone}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => approve({ actorWallet: wallet })}
                      disabled={approving || rejecting}
                      className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white text-xs px-3 py-1.5 rounded"
                    >
                      {approving && approveVars?.actorWallet === wallet ? 'Aprobando...' : 'Aprobar'}
                    </button>
                    <button
                      onClick={() => reject({ actorWallet: wallet })}
                      disabled={approving || rejecting}
                      className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white text-xs px-3 py-1.5 rounded"
                    >
                      {rejecting && rejectVars?.actorWallet === wallet ? 'Rechazando...' : 'Rechazar'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
