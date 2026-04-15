export default function Footer() {
  return (
    <footer className="relative border-t border-white/5 py-6 px-4 mt-auto overflow-hidden">
      {/* Top gradient line */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(to right, rgba(239,68,68,0.3), rgba(234,179,8,0.3), rgba(34,197,94,0.3))' }}
      />

      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
        <p className="text-gray-400">
          <span
            className="font-medium"
            style={{
              background: 'linear-gradient(to right, #f87171, #fde047, #4ade80)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Trazabilidad Logistica
          </span>
          {' '}— TFM 2026
        </p>
        <p className="text-gray-400">Construido sobre Solana</p>
      </div>
    </footer>
  );
}
