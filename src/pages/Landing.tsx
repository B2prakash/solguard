import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Activity,
  Eye,
  Zap,
  Lock,
  TrendingDown,
  Users,
  Clock,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { DottedSurface } from '../components/ui/dotted-surface';
import { AnimatedGlowingSearchBar } from '../components/ui/animated-glowing-search-bar';
import { NeonButton } from '../components/ui/neon-button';

/* ─── shared styles ─── */
const CARD: React.CSSProperties = {
  background: 'rgba(255,255,255,0.03)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  border: '1px solid rgba(255,255,255,0.08)',
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

/* ─── Navbar ─── */
function Navbar() {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-8 py-4"
      style={{
        background: 'rgba(0,0,0,0.3)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div className="flex items-center gap-2.5">
        <div
          className="w-7 h-7 rounded-md flex items-center justify-center"
          style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)' }}
        >
          <Shield size={14} style={{ color: '#EF4444' }} />
        </div>
        <span className="text-white font-bold text-base tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
          Sol<span style={{ color: '#EF4444' }}>Guard</span>
        </span>
      </div>

      <div className="hidden md:flex items-center gap-8 text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
        <a href="#how" className="hover:text-white transition-colors">How it works</a>
        <a href="#risk" className="hover:text-white transition-colors">Risk levels</a>
        <a href="#recent" className="hover:text-white transition-colors">Recent</a>
      </div>

      <div className="flex items-center gap-4">
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium transition-colors"
          style={{ color: 'rgba(255,255,255,0.4)' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}
        >
          GitHub
        </a>
        <NeonButton variant="ghost" size="sm">Docs</NeonButton>
      </div>
    </motion.nav>
  );
}

/* ─── Stats bar ─── */
function StatsBar() {
  const stats = [
    { label: 'Rugs Detected', value: '12,847', icon: Shield },
    { label: 'Wallets Analyzed', value: '2.4M+', icon: Users },
    { label: 'Avg Response', value: '< 2s', icon: Zap },
    { label: 'Accuracy Rate', value: '94.7%', icon: CheckCircle },
  ];

  return (
    <section className="w-full max-w-4xl mx-auto px-6 mt-16">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
      >
        {stats.map((s) => (
          <motion.div
            key={s.label}

            variants={fadeUp}
            className="rounded-xl p-5 flex flex-col gap-1.5"
            style={CARD}
          >
            <s.icon size={15} style={{ color: 'rgba(255,255,255,0.3)' }} />
            <div className="text-2xl font-bold text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
              {s.value}
            </div>
            <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{s.label}</div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ─── Risk levels ─── */
function RiskLevels() {
  const levels = [
    {
      label: 'SAFE',
      range: '0 – 30',
      desc: 'Low risk. Healthy token distribution, adequate liquidity, and no suspicious on-chain patterns.',
      color: '#10B981',
    },
    {
      label: 'CAUTION',
      range: '31 – 65',
      desc: 'Moderate risk. Some red flags detected. Research thoroughly before investing.',
      color: '#F59E0B',
    },
    {
      label: 'DANGER',
      range: '66 – 85',
      desc: 'High risk. Multiple rug pull indicators present. Avoid unless you understand the risks.',
      color: '#EF4444',
    },
    {
      label: 'EXTREME',
      range: '86 – 100',
      desc: 'Critical risk. Strong evidence of scam or active rug pull in progress. Do not interact.',
      color: '#DC2626',
    },
  ];

  return (
    <section id="risk" className="w-full max-w-4xl mx-auto px-6 mt-24">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={fadeUp}
        className="mb-10"
      >
        <h2 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
          Risk Score Levels
        </h2>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
          Every address gets a score from 0–100 based on on-chain behavior.
        </p>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="grid sm:grid-cols-2 md:grid-cols-4 gap-4"
      >
        {levels.map((l) => (
          <motion.div
            key={l.label}

            variants={fadeUp}
            className="rounded-xl p-5 relative overflow-hidden"
            style={{
              ...CARD,
              borderLeft: `3px solid ${l.color}`,
            }}
          >
            <div
              className="text-xs font-bold tracking-widest mb-3"
              style={{ color: l.color }}
            >
              {l.label}
            </div>
            <div className="text-3xl font-bold mb-3 text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
              {l.range}
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.4)' }}>
              {l.desc}
            </p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ─── How it works ─── */
function HowItWorks() {
  const steps = [
    { num: '01', icon: Eye, title: 'Paste Address', desc: 'Enter any Solana token mint address or wallet address into the search bar.' },
    { num: '02', icon: Activity, title: 'On-Chain Scan', desc: 'We fetch holder distribution, liquidity, and transaction history via Covalent GoldRush.' },
    { num: '03', icon: Zap, title: 'AI Analysis', desc: 'Gemini AI synthesizes on-chain signals into a plain-English risk explanation.' },
    { num: '04', icon: Lock, title: 'Risk Report', desc: 'Receive a full risk score with specific red flags and actionable recommendations.' },
  ];

  return (
    <section id="how" className="w-full max-w-4xl mx-auto px-6 mt-24">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={fadeUp}
        className="mb-12"
      >
        <h2 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
          How It Works
        </h2>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
          From address to full risk report in under 2 seconds.
        </p>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="grid sm:grid-cols-2 md:grid-cols-4 gap-4"
      >
        {steps.map((s) => (
          <motion.div
            key={s.num}

            variants={fadeUp}
            className="rounded-xl p-5 relative"
            style={CARD}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
          >
            <span
              className="absolute top-3 right-4 text-5xl font-bold select-none pointer-events-none"
              style={{ color: 'rgba(255,255,255,0.04)', fontFamily: 'Syne, sans-serif' }}
            >
              {s.num}
            </span>
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center mb-4"
              style={{ border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)' }}
            >
              <s.icon size={16} style={{ color: 'rgba(255,255,255,0.6)' }} />
            </div>
            <h3 className="font-semibold text-sm text-white mb-1.5" style={{ fontFamily: 'Syne, sans-serif' }}>
              {s.title}
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.38)' }}>
              {s.desc}
            </p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ─── What We Detect ─── */
function RedFlags() {
  const flags = [
    { icon: Users, label: 'Concentrated Holdings', desc: '+30 pts — top 10 wallets hold >80% of supply' },
    { icon: TrendingDown, label: 'Dev Wallet Dump', desc: '+25 pts — developer selling large amounts' },
    { icon: Clock, label: 'New Token', desc: '+20 pts — token created less than 7 days ago' },
    { icon: Activity, label: 'Low Liquidity', desc: '+15 pts — very low or thin liquidity pools' },
    { icon: Zap, label: 'Volume Spikes', desc: '+10 pts — unusual transaction volume anomalies' },
  ];

  return (
    <section className="w-full max-w-4xl mx-auto px-6 mt-24">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={fadeUp}
        className="mb-10"
      >
        <h2 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
          What We Detect
        </h2>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
          On-chain signals that feed into every risk score.
        </p>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3"
      >
        {flags.map((f) => (
          <motion.div
            key={f.label}

            variants={fadeUp}
            className="rounded-xl p-4"
            style={CARD}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(239,68,68,0.25)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
          >
            <f.icon size={15} style={{ color: '#EF4444', marginBottom: '10px' }} />
            <div className="text-xs font-semibold text-white mb-1.5" style={{ fontFamily: 'Syne, sans-serif' }}>
              {f.label}
            </div>
            <div className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.35)' }}>
              {f.desc}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ─── Recent Detections ─── */
function RecentDetections() {
  const detections = [
    { address: 'Hk7Qd3...xM2p', type: 'Token', score: 89, flag: 'Dev wallet dumped 40%' },
    { address: '9WzDX8...AWWM', type: 'Wallet', score: 73, flag: 'Rapid selling pattern' },
    { address: 'DYw8jC...tJDRo', type: 'Wallet', score: 61, flag: 'Previous rug participation' },
    { address: 'vines1...KiHH', type: 'Wallet', score: 18, flag: 'Clean transaction history' },
  ];

  function scoreColor(s: number) {
    if (s >= 86) return '#DC2626';
    if (s >= 66) return '#EF4444';
    if (s >= 31) return '#F59E0B';
    return '#10B981';
  }
  function scoreLabel(s: number) {
    if (s >= 86) return 'EXTREME';
    if (s >= 66) return 'DANGER';
    if (s >= 31) return 'CAUTION';
    return 'SAFE';
  }

  return (
    <section id="recent" className="w-full max-w-4xl mx-auto px-6 mt-24">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={fadeUp}
        className="flex items-end justify-between mb-8"
      >
        <div>
          <h2 className="text-3xl font-bold text-white mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
            Recent Detections
          </h2>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Live feed of analyzed addresses.</p>
        </div>
        <NeonButton variant="ghost" size="sm" className="hidden md:flex items-center gap-1.5">
          View all <ChevronRight size={13} />
        </NeonButton>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="rounded-xl overflow-hidden"
        style={{ border: '1px solid rgba(255,255,255,0.08)' }}
      >
        {/* Header */}
        <div
          className="grid grid-cols-12 px-5 py-3 text-xs font-medium"
          style={{
            background: 'rgba(255,255,255,0.04)',
            backdropFilter: 'blur(10px)',
            color: 'rgba(255,255,255,0.35)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <span className="col-span-1">Score</span>
          <span className="col-span-4">Address</span>
          <span className="col-span-2">Type</span>
          <span className="col-span-3">Flag</span>
          <span className="col-span-2 text-right">Level</span>
        </div>

        {detections.map((d, i) => (
          <motion.div
            key={d.address}

            variants={fadeUp}
            className="grid grid-cols-12 items-center px-5 py-4 cursor-pointer transition-colors"
            style={{
              background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.01)',
              borderBottom: i < detections.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
              backdropFilter: 'blur(8px)',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
            onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.01)')}
          >
            <div className="col-span-1">
              <span className="text-sm font-bold" style={{ color: scoreColor(d.score), fontFamily: 'Syne, sans-serif' }}>
                {d.score}
              </span>
            </div>
            <div className="col-span-4">
              <span className="text-sm font-mono text-white">{d.address}</span>
            </div>
            <div className="col-span-2">
              <span
                className="text-xs px-2 py-0.5 rounded-md"
                style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                {d.type}
              </span>
            </div>
            <div className="col-span-3 flex items-center gap-1.5">
              <AlertTriangle size={10} style={{ color: scoreColor(d.score), flexShrink: 0 }} />
              <span className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.45)' }}>{d.flag}</span>
            </div>
            <div className="col-span-2 flex items-center justify-end gap-2">
              <span className="text-xs font-bold tracking-wider" style={{ color: scoreColor(d.score) }}>
                {scoreLabel(d.score)}
              </span>
              <ExternalLink size={12} style={{ color: 'rgba(255,255,255,0.2)' }} />
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ─── Footer ─── */
function Footer() {
  return (
    <footer className="w-full max-w-4xl mx-auto px-6 mt-24 mb-12">
      <div
        className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
          >
            <Shield size={11} style={{ color: '#EF4444' }} />
          </div>
          <span className="text-sm font-bold text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
            Sol<span style={{ color: '#EF4444' }}>Guard</span>
          </span>
        </div>
        <p className="text-xs text-center" style={{ color: 'rgba(255,255,255,0.25)' }}>
          Powered by Covalent GoldRush &amp; Google Gemini AI — Not financial advice.
        </p>
        <div className="flex items-center gap-5 text-xs" style={{ color: 'rgba(255,255,255,0.28)' }}>
          {['Privacy', 'Terms', 'API'].map(link => (
            <a
              key={link}
              href="#"
              className="transition-colors"
              onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.65)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.28)')}
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

/* ─── Main ─── */
export default function Landing() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = () => {
    const addr = query.trim();
    if (!addr) return;
    navigate(`/token/${addr}`);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'transparent', position: 'relative' }}>
      {/* Animated white dot wave — fixed behind everything */}
      <DottedSurface />

      <Navbar />

      {/* ── Hero ── */}
      <section className="flex flex-col items-center justify-center pt-44 pb-12 px-6 text-center">

        {/* Live pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-10"
          style={{
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.2)',
            color: '#EF4444',
            backdropFilter: 'blur(8px)',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#EF4444' }} />
          Live on Solana Mainnet
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.65 }}
          className="font-extrabold leading-[1.04] tracking-tight mb-5"
          style={{
            fontFamily: 'Syne, sans-serif',
            fontSize: 'clamp(2.8rem, 7vw, 5.5rem)',
            color: '#ffffff',
            maxWidth: '780px',
          }}
        >
          Don't Get{' '}
          <span style={{ color: '#EF4444', position: 'relative', display: 'inline-block' }}>
            Rugged.
            <motion.span
              style={{
                position: 'absolute',
                bottom: '-4px',
                left: 0,
                right: 0,
                height: '2px',
                background: 'linear-gradient(90deg, #EF4444 60%, transparent)',
                borderRadius: '2px',
                transformOrigin: 'left',
              }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.85, duration: 0.55 }}
            />
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-lg mb-10 leading-relaxed max-w-lg"
          style={{ color: 'rgba(255,255,255,0.52)' }}
        >
          Paste any Solana token or wallet address. Get an instant risk score,
          red flags, and AI-powered analysis in seconds.
        </motion.p>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.5 }}
          className="w-full mb-6"
          style={{ maxWidth: '640px' }}
        >
          <AnimatedGlowingSearchBar
            value={query}
            onChange={setQuery}
            onSearch={handleSearch}
          />
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.52, duration: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-3 mb-8"
        >
          <NeonButton variant="solid" size="md" onClick={() => query.trim() && handleSearch()}>
            <Shield size={15} />
            Analyze Token
          </NeonButton>
          <NeonButton
            variant="ghost"
            size="md"
            onClick={() => { const a = query.trim(); if (a) navigate(`/wallet/${a}`); }}
          >
            <Eye size={15} />
            Check Wallet
          </NeonButton>
        </motion.div>

        {/* Example addresses */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-2"
        >
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>Try example:</span>
          {[
            'vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKiHH',
            'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmkitJDRo',
          ].map(addr => (
            <button
              key={addr}
              onClick={() => setQuery(addr)}
              className="text-xs font-mono rounded-lg px-2.5 py-1 transition-all"
              style={{
                color: 'rgba(255,255,255,0.35)',
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent',
                cursor: 'pointer',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.22)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = 'rgba(255,255,255,0.35)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
              }}
            >
              {addr.slice(0, 8)}…{addr.slice(-4)}
            </button>
          ))}
        </motion.div>
      </section>

      <StatsBar />
      <RiskLevels />
      <HowItWorks />
      <RedFlags />
      <RecentDetections />
      <Footer />
    </div>
  );
}
