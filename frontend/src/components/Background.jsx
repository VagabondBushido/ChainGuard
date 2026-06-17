import { motion } from 'framer-motion';

export default function Background() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-void" />

      {/* Aurora blobs */}
      <motion.div
        className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(124,107,240,0.4) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
        animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[-30%] right-[-15%] w-[60vw] h-[60vw] rounded-full opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(201,169,98,0.35) 0%, transparent 70%)',
          filter: 'blur(100px)',
        }}
        animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-[40%] right-[20%] w-[40vw] h-[40vw] rounded-full opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(79,209,197,0.3) 0%, transparent 70%)',
          filter: 'blur(90px)',
        }}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Fine grid */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
        }}
      />

      {/* Radial vignette */}
      <div className="absolute inset-0 bg-gradient-radial from-transparent via-void/50 to-void" />

      {/* Noise overlay via CSS */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Top light beam */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[1px] h-[40vh] opacity-20"
        style={{
          background: 'linear-gradient(to bottom, rgba(201,169,98,0.8), transparent)',
        }}
      />
    </div>
  );
}
