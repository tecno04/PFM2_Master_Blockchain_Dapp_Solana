import { Outlet } from 'react-router';
import Navbar from '../../components/layout/Navbar';
import NetworkAlert from '../../components/layout/NetworkAlert';
import Footer from '../../components/layout/Footer';
import { useWalletGuard } from '../../hooks/useWalletGuard';

export default function RootLayout() {
  useWalletGuard();

  return (
    <div className="bg-noise relative min-h-screen bg-[#050a0e] text-white flex flex-col">
      {/* Mesh gradient background */}
      <div className="fixed inset-0 bg-mesh-gradient pointer-events-none" />
      {/* Grid pattern overlay */}
      <div className="fixed inset-0 bg-grid-pattern pointer-events-none" />
      {/* Top edge glow — red/warm */}
      <div
        className="fixed top-0 left-0 right-0 pointer-events-none"
        style={{
          height: '600px',
          background: 'radial-gradient(ellipse 80% 60% at 20% 0%, rgba(239,68,68,0.12) 0%, transparent 70%)',
        }}
      />
      {/* Top-right yellow accent */}
      <div
        className="fixed top-0 right-0 pointer-events-none"
        style={{
          width: '800px',
          height: '500px',
          background: 'radial-gradient(ellipse 70% 60% at 80% 10%, rgba(234,179,8,0.08) 0%, transparent 70%)',
        }}
      />
      {/* Bottom glow — green */}
      <div
        className="fixed bottom-0 left-0 right-0 pointer-events-none"
        style={{
          height: '500px',
          background: 'radial-gradient(ellipse 70% 60% at 60% 100%, rgba(34,197,94,0.1) 0%, transparent 70%)',
        }}
      />
      {/* Center subtle warm glow */}
      <div
        className="fixed pointer-events-none"
        style={{
          top: '40%',
          left: '30%',
          width: '600px',
          height: '400px',
          background: 'radial-gradient(ellipse at center, rgba(234,179,8,0.05) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        <NetworkAlert />
        <Navbar />
        <main className="flex-1 pt-16">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
