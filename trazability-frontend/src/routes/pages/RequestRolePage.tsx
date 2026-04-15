import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Navigate } from 'react-router';
import { useRequestRole } from '../../hooks/mutations/useRequestRole';
import { useActorRole } from '../../hooks/useActorRole';
import type { ActorRole } from '../../interfaces';
import BackButton from '../../components/common/BackButton';
import { useIsAdmin } from '../../hooks/useIsAdmin';

const ROLES: { label: string; value: ActorRole }[] = [
  { label: 'Remitente', value: { sender: {} } },
  { label: 'Transportista', value: { carrier: {} } },
  { label: 'Hub', value: { hub: {} } },
  { label: 'Destinatario', value: { recipient: {} } },
  { label: 'Inspector', value: { inspector: {} } },
];

export default function RequestRolePage() {

  const { publicKey } = useWallet();
  const { isApproved, status } = useActorRole();
  const { mutate: requestRole, isPending } = useRequestRole();
  const isAdmin = useIsAdmin();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [cuit, setCuit] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState<number>(0);

  if (!publicKey) return <Navigate to="/" replace />;
  if (isApproved) return <Navigate to="/dashboard" replace />;
  if (isAdmin) return <Navigate to={'/admin'} replace />

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    requestRole({
      firstName,
      lastName,
      cuit,
      address,
      phone,
      role: ROLES[selectedRole].value,
    });
  };

  const isRejected = status === 'rejected';

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <BackButton to="/" />
      <h1 className="text-2xl font-bold mb-2 mt-4">
        {isRejected ? 'Re-solicitar Rol' : 'Solicitar Rol'}
      </h1>
      {isRejected && (
        <p className="text-red-400 text-sm mb-4">
          Tu solicitud anterior fue rechazada. Podes volver a enviar.
        </p>
      )}
      <p className="text-gray-400 text-sm mb-8">
        Completa tus datos para solicitar acceso a la plataforma.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-300 mb-1">Nombre</label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            maxLength={50}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">Apellido</label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            maxLength={50}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">CUIT</label>
          <input
            type="text"
            value={cuit}
            onChange={(e) => setCuit(e.target.value)}
            required
            maxLength={20}
            placeholder="20-12345678-9"
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">Direccion</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
            maxLength={100}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">Telefono</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            maxLength={20}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">Rol</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(Number(e.target.value))}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
          >
            {ROLES.map((role, i) => (
              <option key={i} value={i}>{role.label}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 text-white py-2 rounded font-medium text-sm"
        >
          {isPending ? 'Enviando...' : 'Solicitar Rol'}
        </button>
      </form>
    </div>
  );
}
