import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import { IconAlert, IconGas, IconCheck } from './Icons';

const SEVERITY_STYLES = {
  critical: 'severity-critical',
  high: 'severity-high',
  medium: 'severity-medium',
  low: 'severity-low',
  info: 'severity-info',
};

function ScoreRing({ score }) {
  const spring = useSpring(0, { stiffness: 40, damping: 18 });
  const display = useTransform(spring, (v) => Math.round(v));
  const r = 42;
  const circumference = 2 * Math.PI * r;

  useEffect(() => { spring.set(score); }, [score, spring]);

  const color =
    score >= 80 ? '#4fd1c5' :
    score >= 60 ? '#c9a962' :
    score >= 40 ? '#f59e0b' : '#ef4444';

  const label =
    score >= 80 ? 'Secure' :
    score >= 60 ? 'Moderate' :
    score >= 40 ? 'Risky' : 'Critical';

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative w-44 h-44">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="3" />
          <motion.circle
            cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - score / 100) }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span className="font-display text-5xl font-bold text-white tabular-nums">
            {display}
          </motion.span>
          <span className="label-caps mt-1">{label}</span>
        </div>
        <div
          className="absolute inset-4 rounded-full blur-2xl opacity-20 pointer-events-none"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export default function AuditResults({ audit }) {
  if (!audit) return null;

  const critical = audit.vulnerabilities?.filter((v) => v.severity === 'critical').length || 0;
  const high = audit.vulnerabilities?.filter((v) => v.severity === 'high').length || 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Hero score panel */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel panel-glow overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative p-8 sm:p-10 flex flex-col lg:flex-row items-center gap-10">
          <ScoreRing score={audit.securityScore} />
          <div className="flex-1 text-center lg:text-left">
            <p className="label-caps mb-2">Audit Report</p>
            <h2 className="display-xl text-3xl sm:text-4xl text-white mb-4">
              {audit.contractName}
            </h2>
            <p className="text-mist leading-relaxed max-w-xl mb-6">{audit.summary}</p>
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
              {critical > 0 && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-300 border border-red-400/20">
                  {critical} critical
                </span>
              )}
              {high > 0 && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-orange-500/10 text-orange-300 border border-orange-400/20">
                  {high} high
                </span>
              )}
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-mist border border-white/10">
                {audit.vulnerabilities?.length || 0} findings
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-gold/10 text-gold border border-gold/20">
                {audit.analysisMode === 'ai' ? audit.aiModel : 'static scan'}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Findings */}
      <motion.div variants={stagger} initial="hidden" animate="show" className="panel p-8">
        <div className="flex items-center gap-3 mb-8">
          <IconAlert className="w-5 h-5 text-gold/60" />
          <h3 className="font-display font-semibold text-xl text-white">Findings</h3>
          <span className="text-mist text-sm">({audit.vulnerabilities?.length || 0})</span>
        </div>
        <div className="space-y-4">
          {audit.vulnerabilities?.map((v, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              className="group relative pl-6 border-l-2 border-white/[0.06] hover:border-gold/40 transition-colors py-2"
            >
              <div className="absolute left-0 top-3 w-2 h-2 -translate-x-[5px] rounded-full bg-white/10 group-hover:bg-gold transition-colors" />
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <h4 className="font-semibold text-white/90">{v.title}</h4>
                <span className={`text-[10px] px-2.5 py-1 rounded-full border uppercase tracking-wider font-semibold ${SEVERITY_STYLES[v.severity]}`}>
                  {v.severity}
                </span>
              </div>
              <p className="text-sm text-mist leading-relaxed mb-3">{v.description}</p>
              {v.lineNumber && (
                <p className="font-mono text-xs text-mist/50 mb-2">Line {v.lineNumber}</p>
              )}
              {v.recommendation && (
                <div className="mt-3 p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                  <p className="label-caps !text-[10px] mb-2 text-gold/70">Recommendation</p>
                  <p className="text-sm text-white/70">{v.recommendation}</p>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="panel p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <IconGas className="w-5 h-5 text-gold/60" />
            <h3 className="font-display font-semibold text-lg">Gas Optimizations</h3>
          </div>
          <ul className="space-y-4">
            {audit.gasOptimizations?.map((tip, i) => (
              <li key={i} className="flex gap-4 text-sm text-mist leading-relaxed">
                <span className="font-mono text-gold/40 text-xs mt-0.5 shrink-0">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {tip}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="panel p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <IconCheck className="w-5 h-5 text-gold/60" />
            <h3 className="font-display font-semibold text-lg">Best Practices</h3>
          </div>
          <ul className="space-y-4">
            {audit.bestPractices?.map((tip, i) => (
              <li key={i} className="flex gap-4 text-sm text-mist leading-relaxed">
                <span className="font-mono text-gold/40 text-xs mt-0.5 shrink-0">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {tip}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </motion.div>
  );
}
