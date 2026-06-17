import { motion } from 'framer-motion';
import { SAMPLE_CONTRACTS } from '../data/samples.js';

const SAMPLES = [
  {
    key: 'vulnerable',
    tag: 'High Risk',
    tagColor: 'text-red-300 border-red-400/30 bg-red-500/10',
    borderHover: 'hover:border-red-400/30',
  },
  {
    key: 'secure',
    tag: 'Reference',
    tagColor: 'text-gold-light border-gold/30 bg-gold/10',
    borderHover: 'hover:border-gold/30',
  },
];

export default function SampleContracts({ onSelect }) {
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {SAMPLES.map(({ key, tag, tagColor, borderHover }, i) => {
        const sample = SAMPLE_CONTRACTS[key];
        return (
          <motion.button
            key={key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -2 }}
            onClick={() => onSelect(sample.code)}
            className={`group text-left p-5 rounded-xl border border-white/[0.06] bg-white/[0.02]
              transition-all duration-300 ${borderHover}`}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <span className={`label-caps !text-[10px] px-2 py-1 rounded-full border ${tagColor}`}>
                {tag}
              </span>
              <span className="font-mono text-[10px] text-mist/50 group-hover:text-gold/60 transition-colors">
                LOAD →
              </span>
            </div>
            <p className="font-display font-semibold text-white mb-1">{sample.label}</p>
            <p className="text-sm text-mist leading-relaxed">{sample.description}</p>
          </motion.button>
        );
      })}
    </div>
  );
}
