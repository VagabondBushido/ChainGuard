import { motion } from 'framer-motion';
import { IconFile, IconHistory } from './Icons';

export default function AuditHistory({ audits, onSelect, onClear }) {
  if (!audits?.length) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel p-16 text-center"
      >
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] flex items-center justify-center">
          <IconHistory className="w-7 h-7 text-mist/40" />
        </div>
        <p className="font-display text-xl text-white/80 mb-2">No history yet</p>
        <p className="text-sm text-mist">Past audits are saved locally in your browser</p>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="panel p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="label-caps mb-1">Archive</p>
          <h3 className="font-display font-semibold text-xl text-white">
            Audit History
            <span className="text-mist font-normal text-base ml-2">({audits.length})</span>
          </h3>
        </div>
        {onClear && (
          <button
            onClick={onClear}
            className="text-xs text-mist hover:text-red-300 transition-colors label-caps !tracking-wider"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="divide-y divide-white/[0.04]">
        {audits.map((audit, i) => (
          <motion.button
            key={audit.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => onSelect(audit)}
            className="w-full text-left flex items-center justify-between py-5 group hover:bg-white/[0.02] -mx-4 px-4 rounded-xl transition-colors"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-10 h-10 rounded-xl border border-white/[0.06] bg-white/[0.02] flex items-center justify-center group-hover:border-gold/20 transition-colors">
                <IconFile className="w-4 h-4 text-mist group-hover:text-gold/70 transition-colors" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-white/90 truncate">{audit.contractName}</p>
                <p className="text-xs text-mist/60 mt-0.5 font-mono">
                  {new Date(audit.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0 ml-4">
              <div className="text-right">
                <p className={`font-display text-2xl font-bold tabular-nums ${
                  audit.securityScore >= 80 ? 'text-aurora-cyan' :
                  audit.securityScore >= 60 ? 'text-gold' : 'text-red-400'
                }`}>
                  {audit.securityScore}
                </p>
                <p className="label-caps !text-[9px]">score</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
