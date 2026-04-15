import { motion } from 'framer-motion';
import TiltCard from '../common/TiltCard';

const features = [
  {
    title: 'Registro Inmutable',
    description: 'Cada cambio de estado, checkpoint e incidente queda registrado de forma permanente en Solana.',
    icon: '🔗',
    color: '#f87171',
  },
  {
    title: 'Tracking en Tiempo Real',
    description: 'Seguimiento de ubicacion con mapa interactivo y geolocalizaciones on-chain.',
    icon: '📍',
    color: '#fb923c',
  },
  {
    title: 'Roles y Permisos',
    description: 'Sistema de roles (Remitente, Transportista, Hub, Destinatario, Inspector) con aprobacion de admin.',
    icon: '🔐',
    color: '#fbbf24',
  },
  {
    title: 'Cadena de Frio',
    description: 'Checkpoints con temperatura y humedad para envios que requieren cadena de frio.',
    icon: '❄️',
    color: '#a3e635',
  },
  {
    title: 'Gestion de Incidentes',
    description: 'Reporte y resolucion de incidentes: demoras, perdidas, violaciones de temperatura.',
    icon: '⚠️',
    color: '#34d399',
  },
  {
    title: 'Auditoria Completa',
    description: 'Historial detallado con enlaces directos a Solana Explorer para verificacion publica.',
    icon: '📋',
    color: '#4ade80',
  },
];

const row1 = features.slice(0, 3);
const row2 = features.slice(3, 6);

function FeatureCard({ f }: { f: typeof features[number] }) {
  return (
    <TiltCard
      className="overflow-hidden bg-gray-900/80 border border-gray-800 rounded-lg p-6 w-85 transition-all duration-300 hover:border-opacity-50 group"
      glareColor={`${f.color}15`}
      tiltMax={15}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-1 opacity-40 group-hover:opacity-80 transition-opacity"
        style={{ background: `linear-gradient(to right, ${f.color}, transparent)` }}
      />
      <span className="text-3xl" style={{ transform: 'translateZ(30px)', display: 'inline-block' }}>{f.icon}</span>
      <h3 className="text-lg font-semibold mt-3 mb-2" style={{ transform: 'translateZ(20px)' }}>{f.title}</h3>
      <p className="text-gray-400 text-sm" style={{ transform: 'translateZ(10px)' }}>{f.description}</p>
    </TiltCard>
  );
}

function MarqueeRow({ items, direction }: { items: typeof features; direction: 'left' | 'right' }) {
  // Duplicate items for seamless loop
  const duplicated = [...items, ...items, ...items, ...items];
  const animDir = direction === 'left' ? '-50%' : '0%';
  const animFrom = direction === 'left' ? '0%' : '-50%';

  return (
    <div className="relative overflow-hidden group/marquee">
      {/* Edge fades */}
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-linear-to-r from-[#050a0e] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-linear-to-l from-[#050a0e] to-transparent z-10 pointer-events-none" />

      <motion.div
        className="flex gap-6 w-max"
        animate={{ x: [animFrom, animDir] }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: 'loop',
            duration: 30,
            ease: 'linear',
          },
        }}
        style={{ willChange: 'transform' }}
      >
        {duplicated.map((f, i) => (
          <div key={`${f.title}-${i}`} className="shrink-0" style={{ perspective: '800px' }}>
            <FeatureCard f={f} />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export default function FeaturesSection() {
  return (
    <section className="relative py-20 overflow-hidden">
      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="text-3xl font-bold text-center mb-12 px-4"
      >
        <span
          style={{
            background: 'linear-gradient(to right, #f87171, #fde047, #4ade80)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Funcionalidades
        </span>
      </motion.h2>

      <div className="space-y-6">
        <MarqueeRow items={row1} direction="left" />
        <MarqueeRow items={row2} direction="right" />
      </div>
    </section>
  );
}
