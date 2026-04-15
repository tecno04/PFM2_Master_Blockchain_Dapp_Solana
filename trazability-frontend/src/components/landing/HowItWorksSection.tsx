import { useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import ScrambleText from '../common/ScrambleText';
import TiltCard from '../common/TiltCard';

const steps = [
  { step: '1', title: 'Conecta tu Wallet', description: 'Conecta Phantom, Solflare o Backpack a la plataforma.', color: '#f87171' },
  { step: '2', title: 'Solicita un Rol', description: 'Registra tus datos y solicita el rol que corresponda a tu funcion.', color: '#fb923c' },
  { step: '3', title: 'Admin Aprueba', description: 'El administrador revisa y aprueba la solicitud de rol.', color: '#fbbf24' },
  { step: '4', title: 'Opera en la Red', description: 'Crea envios, registra checkpoints, reporta incidentes y confirma entregas.', color: '#4ade80' },
];

function SolanaIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sol-grad" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9945FF" />
          <stop offset="0.5" stopColor="#14F195" />
          <stop offset="1" stopColor="#00D1FF" />
        </linearGradient>
      </defs>
      <path d="M25.5 98.2a4.3 4.3 0 0 1 3-1.3h88.2a2.1 2.1 0 0 1 1.5 3.7l-17.7 17.7a4.3 4.3 0 0 1-3 1.3H9.3a2.1 2.1 0 0 1-1.5-3.7L25.5 98.2z" fill="url(#sol-grad)" />
      <path d="M25.5 9.7a4.4 4.4 0 0 1 3-1.3h88.2a2.1 2.1 0 0 1 1.5 3.7L100.5 29.8a4.3 4.3 0 0 1-3 1.3H9.3a2.1 2.1 0 0 1-1.5-3.7L25.5 9.7z" fill="url(#sol-grad)" />
      <path d="M100.5 53.7a4.3 4.3 0 0 0-3-1.3H9.3a2.1 2.1 0 0 0-1.5 3.7l17.7 17.7a4.3 4.3 0 0 0 3 1.3h88.2a2.1 2.1 0 0 0 1.5-3.7L100.5 53.7z" fill="url(#sol-grad)" />
    </svg>
  );
}

function FerrisIcon({ size = 22 }: { size?: number }) {
  return (
    <span style={{ fontSize: size, lineHeight: 1, display: 'inline-block' }} role="img" aria-label="Rust Ferris">
      🦀
    </span>
  );
}

const ICON_SIZE = 28;

function StepItem({ step, index, fromRight }: { step: typeof steps[number]; index: number; fromRight: boolean }) {
  const [visible, setVisible] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: fromRight ? 120 : -120, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      viewport={{ once: true }}
      transition={{
        duration: 0.7,
        delay: index * 0.2,
        ease: [0.16, 1, 0.3, 1],
      }}
      onAnimationComplete={() => setVisible(true)}
      className="flex items-start gap-4"
    >
      <div
        className="relative z-10 shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-lg"
        style={{ background: step.color }}
      >
        <motion.div
          className="absolute inset-0 rounded-full"
          animate={{
            boxShadow: [
              `0 0 0 0px ${step.color}40`,
              `0 0 0 10px ${step.color}00`,
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: index * 0.5,
          }}
        />
        {step.step}
      </div>
      <TiltCard
        className="flex-1 bg-gray-900/50 border border-gray-800/50 rounded-lg px-5 py-4"
        tiltMax={10}
        glareColor={`${step.color}12`}
        scale={1.01}
      >
        <h3 className="text-lg font-semibold" style={{ color: step.color, transform: 'translateZ(20px)' }}>
          <ScrambleText
            text={step.title}
            trigger={visible}
            duration={1000}
            style={{ color: step.color }}
          />
        </h3>
        <p className="text-gray-400 text-sm mt-1" style={{ transform: 'translateZ(10px)' }}>
          <ScrambleText
            text={step.description}
            trigger={visible}
            duration={1600}
            className="text-gray-400"
            style={{ color: '#9ca3af' }}
          />
        </p>
      </TiltCard>
    </motion.div>
  );
}

export default function HowItWorksSection() {
  const [arrived, setArrived] = useState(false);

  // The coin position is simply "top: 0%" to "top: 100%" of the line container
  // driven by scroll progress of the section
  const { ref: sectionRef, scrollYProgress } = useScroll({
    offset: ['start 80%', 'end 60%'],
  });

  // 0% scroll → top:0, 100% scroll → top:calc(100% - icon)
  const coinTop = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (v >= 0.95 && !arrived) setArrived(true);
  });

  return (
    <section ref={sectionRef} className="py-20 px-4 max-w-4xl mx-auto">
      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="text-3xl font-bold text-center mb-12"
      >
        <span
          style={{
            background: 'linear-gradient(to right, #f87171, #fde047, #4ade80)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Como Funciona
        </span>
      </motion.h2>

      {/* This is the line + steps + landing container. Coin travels top to bottom of this div */}
      <div className="relative">
        {/* Vertical gradient line — full height of this container */}
        <div
          className="absolute left-5 top-0 bottom-0 hidden sm:block"
          style={{
            background: 'linear-gradient(to bottom, #f87171, #fbbf24, #4ade80, #9945FF)',
            width: '1px',
          }}
        />

        {/* Solana coin — position driven by scroll, top 0% to 100% of this container */}
        <motion.div
          className="absolute hidden sm:block"
          style={{
            left: 20 - ICON_SIZE / 2,
            top: coinTop,
            zIndex: 20,
            marginTop: -(ICON_SIZE / 2),
          }}
        >
          <div
            className="absolute rounded-full blur-md"
            style={{
              width: ICON_SIZE * 2.5,
              height: ICON_SIZE * 2.5,
              top: -(ICON_SIZE * 0.75),
              left: -(ICON_SIZE * 0.75),
              background: 'radial-gradient(circle, rgba(153,69,255,0.4), rgba(20,241,149,0.3), transparent)',
            }}
          />
          <motion.div
            animate={{ rotateY: [0, 360] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="relative"
          >
            <SolanaIcon size={ICON_SIZE} />
          </motion.div>
        </motion.div>

        {/* Steps */}
        <div className="space-y-8">
          {steps.map((s, i) => {
            const fromRight = i === 0 || i === 3;
            return <StepItem key={s.step} step={s} index={i} fromRight={fromRight} />;
          })}
        </div>

        {/* Landing point */}
        <div className="mt-12 flex items-center gap-4">
          <div className="hidden sm:flex shrink-0 w-10 h-10 items-center justify-center">
            <motion.div
              className="rounded-full"
              animate={arrived ? { width: 14, height: 14 } : { width: 8, height: 8 }}
              transition={{ duration: 0.4 }}
              style={{
                background: 'linear-gradient(135deg, #9945FF, #14F195)',
                boxShadow: arrived ? '0 0 16px rgba(153,69,255,0.6)' : 'none',
              }}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            onAnimationComplete={() => setArrived(true)}
            className="flex-1"
          >
            <TiltCard
              className="inline-flex items-center gap-4 px-6 py-3 rounded-xl border"
              tiltMax={14}
              glareColor="rgba(153,69,255,0.1)"
              style={{
                background: 'rgba(15, 15, 20, 0.8)',
                borderColor: 'rgba(153, 69, 255, 0.3)',
                boxShadow: '0 0 30px rgba(153, 69, 255, 0.08), 0 0 60px rgba(20, 241, 149, 0.05)',
              }}
            >
              <div className="flex items-center gap-2">
                <FerrisIcon size={24} />
                <span className="text-gray-600 text-lg">+</span>
                <SolanaIcon size={24} />
              </div>
              <div
                className="w-px h-8"
                style={{ background: 'linear-gradient(to bottom, transparent, rgba(153,69,255,0.4), transparent)' }}
              />
              <div className="flex flex-col">
                <ScrambleText
                  text="Powered by Rust & Solana"
                  trigger={arrived}
                  duration={1800}
                  className="text-sm tracking-wide"
                  style={{ color: '#c4b5fd' }}
                />
                <ScrambleText
                  text="Velocidad. Seguridad. Descentralizacion."
                  trigger={arrived}
                  duration={2400}
                  className="text-xs tracking-wider mt-0.5"
                  style={{ color: '#6b7280' }}
                />
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
