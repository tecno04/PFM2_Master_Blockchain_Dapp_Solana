import type { ProgramAccount, IdlAccounts } from '@coral-xyz/anchor';
import type { TrazabilitySol } from '../../../solana/idl/trazability_sol';
import { getEnumLabel, SHIPMENT_STATUS_LABELS, formatTimestamp } from '../../../lib/formatters';

type ShipmentAccount = IdlAccounts<TrazabilitySol>['shipment'];

interface ShipmentsTableProps {
  shipments: ProgramAccount<ShipmentAccount>[];
}

export default function ShipmentsTable({ shipments }: ShipmentsTableProps) {
  if (shipments.length === 0) {
    return <p className="text-gray-400 text-center py-8">No hay envios.</p>;
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-gray-400 border-b border-gray-700">
          <th className="pb-2 pr-3">ID</th>
          <th className="pb-2 pr-3">Origen</th>
          <th className="pb-2 pr-3">Destino</th>
          <th className="pb-2 pr-3">Estado</th>
          <th className="pb-2 pr-3">Producto</th>
          <th className="pb-2">Creado</th>
        </tr>
      </thead>
      <tbody>
        {shipments.map((s) => (
          <tr key={s.publicKey.toBase58()} className="border-b border-gray-800 hover:bg-gray-800/50">
            <td className="py-2 pr-3 font-mono">{s.account.id.toNumber()}</td>
            <td className="py-2 pr-3 truncate max-w-[120px]">{s.account.origin}</td>
            <td className="py-2 pr-3 truncate max-w-[120px]">{s.account.destination}</td>
            <td className="py-2 pr-3">
              <span className="text-xs px-1.5 py-0.5 rounded bg-gray-700">
                {getEnumLabel(s.account.status, SHIPMENT_STATUS_LABELS)}
              </span>
            </td>
            <td className="py-2 pr-3 font-mono">{s.account.productId.toNumber()}</td>
            <td className="py-2 text-gray-400">{formatTimestamp(s.account.dateCreated.toNumber())}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
