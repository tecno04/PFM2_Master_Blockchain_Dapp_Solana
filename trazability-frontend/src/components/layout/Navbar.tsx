import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useNavigate, Link } from 'react-router';
import { useSolBalance } from '../../hooks/useSolBalance';
import { useIsAdmin } from '../../hooks/useIsAdmin';
import { useActorRole } from '../../hooks/useActorRole';
import { useNetworkValidation } from '../../hooks/useNetworkValidation';
import { useUIStore } from '../../stores/useUIStore';
import NotificationsDropdown from './NotificationsDropdown';

export default function Navbar() {
  const { publicKey } = useWallet();
  const { data: balance } = useSolBalance();
  const isAdmin = useIsAdmin();
  const { isApproved, status } = useActorRole();
  const { isOperational } = useNetworkValidation();
  const navigate = useNavigate();
  const { isMobileMenuOpen, toggleMobileMenu } = useUIStore();

  const truncatedWallet = publicKey
    ? `${publicKey.toBase58().slice(0, 4)}...${publicKey.toBase58().slice(-4)}`
    : null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b border-white/5 overflow-visible">
      {/* Decorative layers — clipped so they don't bleed */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-linear-to-r from-red-950/40 via-yellow-950/30 to-green-950/40" />
        <div className="absolute inset-0 bg-gray-950/70" />
        {/* Gradient line top */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r from-red-500 via-yellow-400 to-green-500" />
        {/* Gradient glow top */}
        <div className="absolute top-0 left-0 right-0 h-8 bg-linear-to-r from-red-500/10 via-yellow-400/10 to-green-500/10 blur-xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <Link to="/" className="font-bold text-lg bg-linear-to-rrom-red-400 via-yellow-300 to-green-400 bg-clip-text text-transparent">
              TraceLog
            </Link>
            {publicKey && isOperational && isApproved && (
              <Link
                to="/dashboard"
                className="text-gray-300 hover:bg-linear-to-r hover:from-red-400 hover:via-yellow-300 hover:to-green-400 hover:bg-clip-text hover:text-transparent text-sm hidden sm:block transition-all"
              >
                Dashboard
              </Link>
            )}
            {publicKey && isOperational && !isAdmin && !isApproved && status !== 'pending' && (
              <Link
                to="/request-role"
                className="text-gray-300 hover:bg-linear-to-r hover:from-red-400 hover:via-yellow-300 hover:to-green-400 hover:bg-clip-text hover:text-transparent text-sm hidden sm:block transition-all"
              >
                Solicitar Rol
              </Link>
            )}
            {publicKey && isOperational && !isAdmin && status === 'pending' && (
              <span className="text-yellow-400/70 text-sm hidden sm:block">
                Rol pendiente
              </span>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-4">
            {publicKey && truncatedWallet && (
              <div className="flex items-center gap-3 text-sm text-gray-300">
                {balance !== undefined && (
                  <span className="bg-gray-800/80 border border-white/10 px-2 py-1 rounded text-xs">
                    {balance.toFixed(2)} SOL
                  </span>
                )}
              </div>
            )}

            {publicKey && <NotificationsDropdown />}

            {isAdmin && isOperational && (
              <button
                onClick={() => navigate('/admin')}
                className="bg-linear-to-rrom-red-500/80 via-yellow-500/80 to-green-500/80 hover:from-red-500 hover:via-yellow-500 hover:to-green-500 text-white text-xs px-3 py-1.5 rounded font-medium transition-all"
              >
                Dashboard Admin
              </button>
            )}

            <WalletMultiButton
              style={{
                background: isOperational || publicKey ? 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)' : '#6b7280',
                fontSize: '0.8rem',
                height: '36px',
                borderRadius: '0.375rem',
              }}
            />
          </div>

          {/* Mobile menu button */}
          <button
            onClick={toggleMobileMenu}
            className="sm:hidden text-gray-300 hover:text-yellow-400 p-2 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="sm:hidden pb-4 space-y-3 border-t border-white/5 pt-3">
            {publicKey && truncatedWallet && (
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <span className="font-mono">{truncatedWallet}</span>
                {balance !== undefined && (
                  <span className="bg-gray-800/80 border border-white/10 px-2 py-1 rounded text-xs">
                    {balance.toFixed(2)} SOL
                  </span>
                )}
              </div>
            )}

            {publicKey && isOperational && isApproved && (
              <Link
                to="/dashboard"
                className="block text-gray-300 hover:text-white text-sm"
                onClick={toggleMobileMenu}
              >
                Dashboard
              </Link>
            )}
            {publicKey && isOperational && !isAdmin && !isApproved && status !== 'pending' && (
              <Link
                to="/request-role"
                className="block text-gray-300 hover:text-white text-sm"
                onClick={toggleMobileMenu}
              >
                Solicitar Rol
              </Link>
            )}
            {publicKey && isOperational && !isAdmin && status === 'pending' && (
              <span className="block text-yellow-400/70 text-sm">
                Rol pendiente
              </span>
            )}

            {isAdmin && isOperational && (
              <button
                onClick={() => { navigate('/admin'); toggleMobileMenu(); }}
                className="bg-linear-to-r from-red-500/80 via-yellow-500/80 to-green-500/80 hover:from-red-500 hover:via-yellow-500 hover:to-green-500 text-white text-xs px-3 py-1.5 rounded font-medium transition-all"
              >
                Dashboard Admin
              </button>
            )}

            {publicKey && <NotificationsDropdown />}

            <WalletMultiButton
              style={{
                background: isOperational || publicKey ? 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)' : '#6b7280',
                fontSize: '0.8rem',
                height: '36px',
                borderRadius: '0.375rem',
                width: '100%',
              }}
            />
          </div>
        )}
      </div>
    </nav>
  );
}
