import type { ProgramAccount, IdlAccounts } from '@coral-xyz/anchor';
import type { TrazabilitySol } from '../../../solana/idl/trazability_sol';
import {
  getEnumKey,
  getEnumLabel,
  ACTOR_ROLE_LABELS,
  ACTOR_STATUS_LABELS,
  truncateWallet,
} from '../../../lib/formatters';

type ActorAccount = IdlAccounts<TrazabilitySol>['actor'];

interface ActorsTableProps {
  actors: ProgramAccount<ActorAccount>[];
}

export default function ActorsTable({ actors }: ActorsTableProps) {
  if (actors.length === 0) {
    return <p className="text-gray-400 text-center py-8">No hay usuarios con este rol.</p>;
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-gray-400 border-b border-gray-700">
          <th className="pb-2 pr-3">Nombre</th>
          <th className="pb-2 pr-3">Apellido</th>
          <th className="pb-2 pr-3">CUIT</th>
          <th className="pb-2 pr-3">Telefono</th>
          <th className="pb-2 pr-3">Rol</th>
          <th className="pb-2 pr-3">Estado</th>
          <th className="pb-2">Wallet</th>
        </tr>
      </thead>
      <tbody>
        {actors.map((a) => (
          <tr key={a.publicKey.toBase58()} className="border-b border-gray-800 hover:bg-gray-800/50">
            <td className="py-2 pr-3">{a.account.firstName}</td>
            <td className="py-2 pr-3">{a.account.lastName}</td>
            <td className="py-2 pr-3 font-mono">{a.account.cuit}</td>
            <td className="py-2 pr-3">{a.account.phone}</td>
            <td className="py-2 pr-3">
              <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400">
                {getEnumLabel(a.account.role, ACTOR_ROLE_LABELS)}
              </span>
            </td>
            <td className="py-2 pr-3">
              <span className={`text-xs px-1.5 py-0.5 rounded ${
                getEnumKey(a.account.status) === 'approved'
                  ? 'bg-green-500/20 text-green-400'
                  : getEnumKey(a.account.status) === 'rejected'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-yellow-500/20 text-yellow-400'
              }`}>
                {getEnumLabel(a.account.status, ACTOR_STATUS_LABELS)}
              </span>
            </td>
            <td className="py-2 font-mono text-xs">{truncateWallet(a.account.wallet.toBase58())}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
