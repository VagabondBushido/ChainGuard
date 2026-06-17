import { motion } from 'framer-motion';

export default function Header({ aiLabel }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="mx-auto max-w-7xl px-6 h-20 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4"
        >
          <div className="relative w-10 h-10 flex items-center justify-center">
            <div className="absolute inset-0 rounded-xl bg-gold/10 border border-gold/20" />
            <img src="/shield.svg" alt="" className="w-6 h-6 relative z-10" />
          </div>
          <div>
            <p className="font-display font-bold text-lg tracking-tight text-white leading-none">
              ChainGuard
            </p>
            <p className="label-caps mt-1 !text-[10px] !tracking-[0.25em]">Security Analysis</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/[0.08] bg-ink/60 backdrop-blur-xl"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-40" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-gold" />
          </span>
          <span className="text-xs font-medium text-mist">{aiLabel || 'Analyzer'}</span>
        </motion.div>
      </div>
    </header>
  );
}
