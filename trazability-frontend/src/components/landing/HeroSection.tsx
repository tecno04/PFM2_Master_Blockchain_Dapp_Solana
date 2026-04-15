import { motion } from 'framer-motion';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Link } from 'react-router';
import { useActorRole } from '../../hooks/useActorRole';
import { useNetworkValidation } from '../../hooks/useNetworkValidation';
import RollingText from '../common/RollingText';
import TiltCard from '../common/TiltCard';
import { useIsAdmin } from '../../hooks/useIsAdmin';

const heroWords = ['en Solana', 'Inmutable', 'Transparente', 'Descentralizada', 'On-Chain'];

export default function HeroSection() {
  const { publicKey } = useWallet();
  const { isApproved, status } = useActorRole();
  const { isOperational } = useNetworkValidation();
  const isAdmin = useIsAdmin();

  return (
    <section className="relative flex flex-col items-center justify-center min-h-[80vh] px-4 text-center space-y-6 overflow-hidden">
      {/* Background gradient orbs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-red-500/10 rounded-full blur-3xl" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-yellow-500/8 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />

      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight"
      >
        Trazabilidad Logistica
        <br />
        <RollingText words={heroWords} interval={2800} />
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="relative text-gray-400 max-w-2xl text-lg"
      >
        Plataforma descentralizada para el seguimiento completo de envios.
        Cada movimiento queda registrado de forma inmutable en la blockchain.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="relative"
      >
        {publicKey ? (
          isOperational ? (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {isApproved ? (
                <TiltCard
                  className="inline-block rounded-lg"
                  tiltMax={20}
                  glareColor="rgba(34,197,94,0.15)"
                  scale={1.05}
                >
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium text-base"
                    style={{
                      background: 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)',
                    }}
                  >
                    Ir al Dashboard
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>
                </TiltCard>
              ) :  isAdmin ? (
                <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium text-base"
                style={{
                  background: 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)',
                }}
              >
                Ir al Dashboard Admin
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              ) : status === 'pending' ? (
                <div className="px-5 py-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 text-sm">
                  Tu solicitud de rol esta pendiente de aprobacion
                </div>
              ) : (
                <TiltCard
                  className="inline-block rounded-lg"
                  tiltMax={20}
                  glareColor="rgba(234,179,8,0.15)"
                  scale={1.05}
                >
                  <Link
                    to="/request-role"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium text-base"
                    style={{
                      background: 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)',
                    }}
                  >
                    Solicitar Rol
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>
                </TiltCard>
              )}
            </div>
          ) : (
            <div className="px-5 py-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
              Servicio no disponible — contacta al administrador
            </div>
          )
        ) : (
          <TiltCard
            className="inline-block rounded-lg"
            tiltMax={20}
            glareColor="rgba(234,179,8,0.15)"
            scale={1.05}
          >
            <WalletMultiButton
              style={{
                background: 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)',
                fontSize: '1rem',
                height: '48px',
                borderRadius: '0.5rem',
              }}
            />
          </TiltCard>
        )}
      </motion.div>
    </section>
  );
}
