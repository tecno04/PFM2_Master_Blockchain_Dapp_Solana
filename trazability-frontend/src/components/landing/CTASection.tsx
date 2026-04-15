import { motion } from 'framer-motion';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Link } from 'react-router';
import { useActorRole } from '../../hooks/useActorRole';
import { useNetworkValidation } from '../../hooks/useNetworkValidation';
import RollingText from '../common/RollingText';
import TiltCard from '../common/TiltCard';

const ctaWords = ['Envios', 'Paquetes', 'Cargas', 'Rutas'];

export default function CTASection() {
  const { publicKey } = useWallet();
  const { isApproved, status } = useActorRole();
  const { isOperational } = useNetworkValidation();

  return (
    <section className="py-20 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto"
      >
        <TiltCard
          className="relative text-center bg-gray-900/80 border border-gray-800 rounded-2xl p-10 overflow-hidden"
          tiltMax={10}
          glareColor="rgba(234,179,8,0.08)"
        >
          {/* Background gradient glow */}
          <div
            className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-40 blur-3xl"
            style={{ background: 'linear-gradient(to right, rgba(239,68,68,0.15), rgba(234,179,8,0.15), rgba(34,197,94,0.15))' }}
          />
          {/* Top border gradient */}
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(to right, rgba(239,68,68,0.5), rgba(234,179,8,0.5), rgba(34,197,94,0.5))' }}
          />

          <h2 className="relative text-2xl sm:text-3xl font-bold mb-4" style={{ transform: 'translateZ(25px)' }}>
            Comienza a Rastrear tus{' '}
            <RollingText words={ctaWords} interval={2200} />
          </h2>
          <p className="relative text-gray-400 mb-6" style={{ transform: 'translateZ(15px)' }}>
            {publicKey
              ? 'Accede a la plataforma y gestiona tus envios de forma descentralizada.'
              : 'Conecta tu wallet y accede a la plataforma de trazabilidad descentralizada.'}
          </p>
          <div className="relative" style={{ transform: 'translateZ(35px)' }}>
            {publicKey && !isOperational ? (
              <span className="inline-block px-5 py-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
                Servicio no disponible — contacta al administrador
              </span>
            ) : publicKey ? (
              isApproved ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium"
                  style={{
                    background: 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)',
                  }}
                >
                  Ir al Dashboard
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              ) : status === 'pending' ? (
                <span className="inline-block px-5 py-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 text-sm">
                  Solicitud de rol pendiente
                </span>
              ) : (
                <Link
                  to="/request-role"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium"
                  style={{
                    background: 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)',
                  }}
                >
                  Solicitar Rol
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              )
            ) : (
              <WalletMultiButton
                style={{
                  background: 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)',
                  fontSize: '1rem',
                  height: '48px',
                  borderRadius: '0.5rem',
                }}
              />
            )}
          </div>
        </TiltCard>
      </motion.div>
    </section>
  );
}
