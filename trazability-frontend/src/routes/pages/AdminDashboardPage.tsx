import { useSearchParams } from 'react-router';
import StatsCards from '../../components/admin/StatsCards';
import RoleRequestsTable from '../../components/admin/RoleRequestsTable';
import RegisterProductsModal from '../../components/admin/RegisterProductsModal';
import StatsDetailModal from '../../components/admin/StatsDetailModal';

export default function AdminDashboardPage() {
  const [, setSearchParams] = useSearchParams();

  const openModal = () => {
    setSearchParams({ OpenModalAdmin: 'true' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Dashboard Admin</h1>
        <button
          onClick={openModal}
          className="px-4 py-2 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90"
          style={{
            background: 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)',
          }}
        >
          Registrar Productos
        </button>
      </div>

      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-3">Estadisticas</h2>
        <StatsCards />
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Solicitudes de Rol Pendientes</h2>
        <RoleRequestsTable />
      </section>

      <RegisterProductsModal />
      <StatsDetailModal />
    </div>
  );
}
