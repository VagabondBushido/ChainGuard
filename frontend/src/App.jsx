import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Background from './components/Background';
import Header from './components/Header';
import CodeEditor from './components/CodeEditor';
import AuditResults from './components/AuditResults';
import SampleContracts from './components/SampleContracts';
import AuditHistory from './components/AuditHistory';
import { IconSearch, IconChart, IconHistory } from './components/Icons';
import { loadAudits, saveAudit, clearHistory } from './hooks/useAuditHistory';
import { analyzeContract, getHealth } from './services/api';

const TABS = [
  { id: 'audit', label: 'Audit', Icon: IconSearch },
  { id: 'results', label: 'Results', Icon: IconChart },
  { id: 'history', label: 'History', Icon: IconHistory },
];

const STATS = [
  { value: '11+', label: 'Vulnerability checks' },
  { value: '<50ms', label: 'Analysis time' },
  { value: '0.8.x', label: 'Solidity support' },
];

export default function App() {
  const [sourceCode, setSourceCode] = useState('');
  const [audit, setAudit] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [aiLabel, setAiLabel] = useState('Static Analyzer');
  const [activeTab, setActiveTab] = useState('audit');

  useEffect(() => {
    getHealth().then((h) => setAiLabel(h.label || 'Static Analyzer')).catch(() => {});
    setHistory(loadAudits());
  }, []);

  async function handleAnalyze() {
    if (!sourceCode.trim()) {
      setError('Please paste or load a Solidity contract');
      return;
    }
    setLoading(true);
    setError(null);
    setAudit(null);
    try {
      const result = await analyzeContract(sourceCode);
      setAudit(result);
      saveAudit(result);
      setHistory(loadAudits());
      setActiveTab('results');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative">
      <Background />
      <Header aiLabel={aiLabel} />

      <main className="pt-28 pb-20 px-6 max-w-7xl mx-auto">
        {/* Hero — only on audit tab */}
        <AnimatePresence>
          {activeTab === 'audit' && (
            <motion.section
              key="hero"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mb-16 grid lg:grid-cols-[1.2fr_1fr] gap-12 items-end"
            >
              <div>
                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="label-caps text-gold/70 mb-6"
                >
                  Solidity Security Platform
                </motion.p>
                <h1 className="display-xl text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.05] text-white mb-6">
                  Find vulnerabilities
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold via-gold-light to-aurora-cyan">
                    before deployment
                  </span>
                </h1>
                <p className="text-mist text-lg leading-relaxed max-w-md">
                  Deep static analysis for smart contracts. Paste your source,
                  receive a full security report in milliseconds.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {STATS.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="panel p-5 text-center"
                  >
                    <p className="font-display text-2xl font-bold text-gold mb-1">{stat.value}</p>
                    <p className="label-caps !text-[9px] leading-tight">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <nav className="flex items-center gap-1 mb-10 p-1 rounded-full border border-white/[0.06] bg-ink/50 backdrop-blur-xl w-fit">
          {TABS.map((tab) => {
            const TabIcon = tab.Icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-colors duration-300 ${
                  isActive ? 'text-void' : 'text-mist hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="navPill"
                    className="absolute inset-0 bg-gold rounded-full"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative flex items-center gap-2">
                  <TabIcon className="w-4 h-4" />
                  {tab.label}
                  {tab.id === 'results' && audit && (
                    <span className="w-1.5 h-1.5 rounded-full bg-void/60" />
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        <AnimatePresence mode="wait">
          {activeTab === 'audit' && (
            <motion.div
              key="audit"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-8"
            >
              <div>
                <p className="label-caps mb-4">Sample Contracts</p>
                <SampleContracts onSelect={setSourceCode} />
              </div>

              <div>
                <p className="label-caps mb-4">Source Code</p>
                <CodeEditor value={sourceCode} onChange={setSourceCode} disabled={loading} />
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-sm text-red-300 bg-red-500/10 border border-red-400/20 rounded-xl px-5 py-4"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-wrap gap-4 pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? 'Analyzing...' : 'Run Security Audit'}
                </motion.button>
                <button
                  onClick={() => { setSourceCode(''); setError(null); }}
                  className="btn-secondary"
                  disabled={loading}
                >
                  Clear
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              {audit ? (
                <AuditResults audit={audit} />
              ) : (
                <div className="panel p-20 text-center">
                  <IconChart className="w-12 h-12 mx-auto mb-6 text-mist/30" />
                  <p className="font-display text-2xl text-white/70 mb-2">No results yet</p>
                  <p className="text-mist mb-8">Run an audit to generate your security report</p>
                  <button onClick={() => setActiveTab('audit')} className="btn-secondary">
                    Start audit
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <AuditHistory
                audits={history}
                onSelect={(entry) => { setAudit(entry); setActiveTab('results'); }}
                onClear={() => { clearHistory(); setHistory([]); }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-white/[0.04] py-8 text-center">
        <p className="label-caps !text-[10px] text-mist/40">
          ChainGuard · Smart Contract Security
        </p>
      </footer>
    </div>
  );
}
