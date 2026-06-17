import { motion } from 'framer-motion';

export default function CodeEditor({ value, onChange, disabled }) {
  const lines = Math.max(value.split('\n').length, 24);

  return (
    <div className="relative group">
      <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-br from-gold/20 via-transparent to-aurora-violet/20 opacity-0 group-focus-within:opacity-100 transition-opacity duration-700 blur-sm" />

      <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] bg-[#07070c]">
        {/* Title bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.06] bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-gold/40" />
            </div>
            <span className="font-mono text-xs text-mist">contract.sol</span>
          </div>
          <span className="font-mono text-[10px] text-mist/60 tracking-wider">
            SOLIDITY
          </span>
        </div>

        <div className="relative flex min-h-[360px] max-h-[480px]">
          {/* Gutter */}
          <div className="hidden sm:block py-5 pl-4 pr-3 select-none border-r border-white/[0.04] bg-black/20">
            {Array.from({ length: lines }, (_, i) => (
              <div key={i} className="font-mono text-[11px] text-white/15 leading-6 h-6 text-right w-6">
                {i + 1}
              </div>
            ))}
          </div>

          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            placeholder="// Paste Solidity source here..."
            spellCheck={false}
            className="flex-1 w-full py-5 px-5 bg-transparent font-mono text-[13px] text-white/80
              placeholder:text-white/15 leading-6 resize-y focus:outline-none
              disabled:opacity-40 caret-gold selection:bg-gold/20"
          />

          {disabled && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-void/60 backdrop-blur-[2px] flex items-center justify-center"
            >
              <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full border-2 border-gold/30 border-t-gold animate-spin" />
                <p className="label-caps text-gold/80">Analyzing contract</p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
