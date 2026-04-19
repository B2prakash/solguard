import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import {
  Eye, CheckCircle, XCircle,
  ArrowLeft, Share2, Copy, Check, Zap,
  ShieldCheck, ShieldAlert, ShieldX,
} from 'lucide-react';
import { DottedSurface } from '../components/ui/dotted-surface';
import { NeonButton } from '../components/ui/neon-button';
import {
  getWalletBalances, getWalletTransactions,
  calculateRisk, buildTxChartData, buildPieData,
  type BalancesResponse, type TxResponse, type RiskResult,
} from '../services/goldRushService';
import { getRiskExplanation } from '../services/geminiService';

/* ─── constants ─── */
const CARD: React.CSSProperties = {
  background: 'rgba(0,0,0,0.6)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '16px',
};

const PIE_COLORS = ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444'];

const LOAD_STEPS = [
  'Connecting to GoldRush API...',
  'Fetching wallet history...',
  'Computing trust score...',
  'Generating AI recommendation...',
];

/* Trust levels (inverted from risk) */
type TrustLevel = 'HIGHLY TRUSTED' | 'TRUSTED' | 'SUSPICIOUS' | 'UNTRUSTED';

function getTrustLevel(trust: number): TrustLevel {
  if (trust >= 75) return 'HIGHLY TRUSTED';
  if (trust >= 50) return 'TRUSTED';
  if (trust >= 25) return 'SUSPICIOUS';
  return 'UNTRUSTED';
}

function trustColor(level: TrustLevel) {
  if (level === 'HIGHLY TRUSTED') return '#10B981';
  if (level === 'TRUSTED')        return '#F59E0B';
  if (level === 'SUSPICIOUS')     return '#F97316';
  return '#EF4444';
}

function trustGradient(level: TrustLevel) {
  if (level === 'HIGHLY TRUSTED') return 'from-emerald-600 to-green-400';
  if (level === 'TRUSTED')        return 'from-amber-600 to-yellow-400';
  if (level === 'SUSPICIOUS')     return 'from-orange-600 to-amber-400';
  return 'from-red-700 to-red-500';
}

type OTCMeta = { icon: typeof ShieldCheck; label: string; sublabel: string; color: string; bgColor: string };
function otcRecommendation(level: TrustLevel): OTCMeta {
  if (level === 'HIGHLY TRUSTED') return { icon: ShieldCheck, label: 'Safe to trade', sublabel: 'This wallet shows no major red flags for OTC trading.', color: '#10B981', bgColor: 'rgba(16,185,129,0.08)' };
  if (level === 'TRUSTED')        return { icon: ShieldAlert, label: 'Verify identity first', sublabel: 'Some risk indicators present. Proceed with caution and verify before trading.', color: '#F59E0B', bgColor: 'rgba(245,158,11,0.08)' };
  if (level === 'SUSPICIOUS')     return { icon: ShieldAlert, label: 'High risk — be careful', sublabel: 'Multiple suspicious signals detected. Only trade with strong verification.', color: '#F97316', bgColor: 'rgba(249,115,22,0.08)' };
  return { icon: ShieldX, label: 'Do not trade', sublabel: 'Critical trust issues detected. We strongly advise against any OTC transactions.', color: '#EF4444', bgColor: 'rgba(239,68,68,0.08)' };
}

/* ─── Loading screen ─── */
function LoadingScreen({ step }: { step: number }) {
  const pct = Math.round((step / 4) * 100);
  return (
    <div style={{ minHeight: '100vh', background: 'transparent', position: 'relative' }}>
      <DottedSurface />
      <div className="flex flex-col items-center justify-center min-h-screen px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm p-8 rounded-2xl text-center"
          style={CARD}
        >
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
            style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)' }}
          >
            <Eye size={28} style={{ color: '#10B981' }} />
          </motion.div>

          <h2 className="text-white font-bold text-lg mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
            Checking wallet trust...
          </h2>
          <p className="text-xs mb-6" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Analyzing on-chain patterns
          </p>

          <div className="space-y-2 mb-6 text-left">
            {LOAD_STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-3">
                <div className="w-4 h-4 flex items-center justify-center shrink-0">
                  {i < step
                    ? <CheckCircle size={14} style={{ color: '#10B981' }} />
                    : i === step
                    ? <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-3 h-3 border-2 rounded-full"
                        style={{ borderColor: 'rgba(255,255,255,0.2)', borderTopColor: '#10B981' }}
                      />
                    : <div className="w-2 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }} />
                  }
                </div>
                <span className="text-xs" style={{ color: i <= step ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.25)' }}>
                  {s}
                </span>
              </div>
            ))}
          </div>

          <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #10B981, #3B82F6)' }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
          <p className="text-xs mt-2" style={{ color: 'rgba(255,255,255,0.3)' }}>{pct}%</p>
        </motion.div>
      </div>
    </div>
  );
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'rgba(0,0,0,0.85)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px' }}>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 2 }}>{label}</p>
      <p style={{ color: '#ffffff', fontSize: 13, fontWeight: 700 }}>{payload[0].value} txns</p>
    </div>
  );
}

/* ─── Main ─── */
export default function WalletAnalysis() {
  const { address } = useParams<{ address: string }>();
  const navigate = useNavigate();

  const [loading,       setLoading]       = useState(true);
  const [loadStep,      setLoadStep]      = useState(0);
  const [balances,      setBalances]      = useState<BalancesResponse | null>(null);
  const [transactions,  setTransactions]  = useState<TxResponse | null>(null);
  const [risk,          setRisk]          = useState<RiskResult | null>(null);
  const [aiText,        setAiText]        = useState('');
  const [displayScore,  setDisplayScore]  = useState(0);
  const [copied,        setCopied]        = useState(false);

  useEffect(() => {
    async function fetchData() {
      setLoadStep(0);
      const bal  = await getWalletBalances(address!);
      setBalances(bal);
      setLoadStep(1);
      const txns = await getWalletTransactions(address!);
      setTransactions(txns);
      setLoadStep(2);
      const riskResult = calculateRisk(bal, txns);
      setRisk(riskResult);
      setLoadStep(3);
      const explanation = await getRiskExplanation(
        riskResult.score, riskResult.level, riskResult.flags, 'wallet'
      );
      setAiText(explanation);
      setLoading(false);
    }
    fetchData();
  }, [address]);

  /* animate trust score counting up */
  useEffect(() => {
    if (!risk) return;
    const target = 100 - risk.score;
    let current  = 0;
    const timer  = setInterval(() => {
      current += 2;
      setDisplayScore(Math.min(current, target));
      if (current >= target) clearInterval(timer);
    }, 18);
    return () => clearInterval(timer);
  }, [risk]);

  function copyAddress() {
    navigator.clipboard.writeText(address || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function shareOnX() {
    const trustScore = risk ? 100 - risk.score : 0;
    const text = encodeURIComponent(
      `Just checked this Solana wallet on SolGuard 🛡️\n` +
      `Trust Score: ${trustScore}/100 — ${risk ? getTrustLevel(trustScore as any) : ''}\n` +
      `Check yours: solguard.netlify.app\n` +
      `@goldrushdev #Solana #OTC`
    );
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
  }

  const short = address
    ? `${address.slice(0, 8)}...${address.slice(-8)}`
    : '';

  if (loading) return <LoadingScreen step={loadStep} />;

  const trustScore = risk ? 100 - risk.score : 0;
  const trustLevel = getTrustLevel(trustScore);
  const tColor     = trustColor(trustLevel);
  const otc        = otcRecommendation(trustLevel);
  const pieData    = balances     ? buildPieData(balances)         : [];
  const chartData  = transactions ? buildTxChartData(transactions) : [];
  const totalVal   = balances?.items.reduce((s, t) => s + (t.quote ?? 0), 0) ?? 0;

  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] as const },
    },
  };

  return (
    <div style={{ minHeight: '100vh', background: 'transparent', position: 'relative' }}>
      <DottedSurface />

      <div className="max-w-5xl mx-auto px-4 md:px-6 pt-8 pb-20">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm transition-colors"
            style={{ color: 'rgba(255,255,255,0.5)', cursor: 'pointer', background: 'none', border: 'none' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#ffffff')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}
          >
            <ArrowLeft size={16} /> Back to search
          </button>

          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)' }}
          >
            <Zap size={10} style={{ color: '#F59E0B' }} />
            Powered by GoldRush
          </div>
        </motion.div>

        {/* ── Address bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="flex items-center justify-between gap-4 mb-8 p-4 rounded-2xl"
          style={CARD}
        >
          <div>
            <div className="text-xs mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Wallet Trust Analysis
            </div>
            <span className="font-mono text-sm text-white break-all">{short}</span>
          </div>
          <button
            onClick={copyAddress}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all shrink-0"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: copied ? '#10B981' : 'rgba(255,255,255,0.6)',
              cursor: 'pointer',
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </motion.div>

        {/* ── Trust Score Hero ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-6 p-8 rounded-2xl text-center"
          style={{ ...CARD, borderColor: `${tColor}30` }}
        >
          <div className="text-xs font-semibold tracking-widest mb-4 uppercase" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Trust Score
          </div>

          <motion.div
            className={`font-extrabold bg-gradient-to-b ${trustGradient(trustLevel)} bg-clip-text text-transparent`}
            style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(5rem, 15vw, 9rem)', lineHeight: 1 }}
          >
            {displayScore}
          </motion.div>
          <div className="text-lg mb-6" style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'Syne, sans-serif' }}>/100</div>

          <div
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm mb-6"
            style={{
              background: `${tColor}15`,
              border: `1px solid ${tColor}40`,
              color: tColor,
              fontFamily: 'Syne, sans-serif',
              letterSpacing: '0.08em',
            }}
          >
            <otc.icon size={15} />
            {trustLevel}
          </div>

          <div className="w-full max-w-xs mx-auto h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${tColor}80, ${tColor})` }}
              initial={{ width: 0 }}
              animate={{ width: `${trustScore}%` }}
              transition={{ delay: 0.3, duration: 1, ease: 'easeOut' }}
            />
          </div>
        </motion.div>

        {/* ── OTC Recommendation ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="mb-6 p-6 rounded-2xl"
          style={{
            ...CARD,
            borderColor: `${otc.color}30`,
            background: otc.bgColor,
            backdropFilter: 'blur(20px)',
          }}
        >
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: `${otc.color}15`, border: `1px solid ${otc.color}30` }}
            >
              <otc.icon size={22} style={{ color: otc.color }} />
            </div>
            <div>
              <div className="text-xs font-semibold tracking-wider mb-1" style={{ color: `${otc.color}cc` }}>
                OTC RECOMMENDATION
              </div>
              <div className="font-bold text-base text-white mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
                {otc.label}
              </div>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>
                {otc.sublabel}
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── Stats row ── */}
        <motion.div
          initial="hidden"
          animate="show"
          className="grid grid-cols-3 gap-4 mb-6"
        >
          {[
            { label: 'Portfolio Value', value: `$${totalVal.toFixed(2)}` },
            { label: 'Token Holdings',  value: `${balances?.items.length ?? 0}` },
            { label: 'Transactions',    value: `${transactions?.items.length ?? 0}` },
          ].map((s) => (
            <motion.div
              key={s.label}
  
              variants={fadeUp}
              className="p-5 rounded-2xl text-center"
              style={CARD}
            >
              <div className="text-xl font-bold text-white mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
                {s.value}
              </div>
              <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{s.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Flags + AI ── */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {/* Trust factors */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
            className="p-6 rounded-2xl"
            style={CARD}
          >
            <h3 className="font-bold text-base text-white mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
              Trust Factors
            </h3>
            <div className="space-y-2.5">
              {risk?.flags.map(flag => (
                <div key={flag} className="flex items-start gap-2.5">
                  <XCircle size={14} style={{ color: '#EF4444', marginTop: 2, flexShrink: 0 }} />
                  <span className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>{flag}</span>
                </div>
              ))}
              {risk?.positives.map(pos => (
                <div key={pos} className="flex items-start gap-2.5">
                  <CheckCircle size={14} style={{ color: '#10B981', marginTop: 2, flexShrink: 0 }} />
                  <span className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>{pos}</span>
                </div>
              ))}
              {!risk?.flags.length && !risk?.positives.length && (
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>No issues detected.</p>
              )}
            </div>
          </motion.div>

          {/* AI card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.27 }}
            className="p-6 rounded-2xl flex flex-col"
            style={CARD}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
                AI Wallet Analysis
              </h3>
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs"
                style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: 'rgba(147,197,253,0.8)' }}
              >
                <Zap size={10} />
                Gemini AI
              </div>
            </div>
            <AnimatePresence>
              {aiText ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm leading-relaxed flex-1"
                  style={{ color: 'rgba(255,255,255,0.65)' }}
                >
                  {aiText}
                </motion.p>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 rounded-full"
                    style={{ borderColor: 'rgba(255,255,255,0.1)', borderTopColor: '#3B82F6' }}
                  />
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* ── Charts ── */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {/* Portfolio pie */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32 }}
            className="p-6 rounded-2xl"
            style={CARD}
          >
            <h3 className="font-bold text-base text-white mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
              Portfolio Distribution
            </h3>
            {pieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} opacity={0.85} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'rgba(0,0,0,0.85)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12, color: '#fff' }}
                      formatter={(val) => [`$${Number(val).toFixed(2)}`, 'Value']}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-2 mt-2">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>
                      <span className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {d.name} {d.pct}%
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>No valued tokens to chart.</p>
            )}
          </motion.div>

          {/* Tx line chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.37 }}
            className="p-6 rounded-2xl"
            style={CARD}
          >
            <h3 className="font-bold text-base text-white mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
              Transaction Activity
            </h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} interval={3} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Line type="monotone" dataKey="count" stroke={tColor} strokeWidth={2} dot={{ fill: tColor, r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* ── Holdings table ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42 }}
          className="p-6 rounded-2xl mb-6"
          style={CARD}
        >
          <h3 className="font-bold text-base text-white mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
            Token Holdings
          </h3>
          <div className="overflow-x-auto">
            <div
              className="grid grid-cols-12 text-xs font-medium px-3 py-2 rounded-lg mb-1"
              style={{ color: 'rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.04)' }}
            >
              <span className="col-span-4">Token</span>
              <span className="col-span-3">Balance</span>
              <span className="col-span-3">Value (USD)</span>
              <span className="col-span-2 text-right">Status</span>
            </div>
            {balances?.items.map((t, i) => {
              const isSpam = !t.contract_ticker_symbol || t.quote === 0;
              const bal    = (parseInt(t.balance) / Math.pow(10, t.contract_decimals)).toFixed(2);
              return (
                <div
                  key={i}
                  className="grid grid-cols-12 items-center px-3 py-3 rounded-lg text-xs"
                  style={{
                    background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent',
                    borderBottom: i < (balances?.items.length ?? 0) - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  }}
                >
                  <div className="col-span-4">
                    <div className="font-semibold text-white">{t.contract_ticker_symbol || '—'}</div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 10 }}>{t.contract_name}</div>
                  </div>
                  <div className="col-span-3 font-mono" style={{ color: 'rgba(255,255,255,0.6)' }}>
                    {parseFloat(bal).toLocaleString()}
                  </div>
                  <div className="col-span-3 font-semibold text-white">
                    {t.quote > 0 ? `$${t.quote.toFixed(2)}` : '—'}
                  </div>
                  <div className="col-span-2 text-right">
                    {isSpam
                      ? <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>Spam</span>
                      : <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}>OK</span>
                    }
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* ── Share ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex items-center justify-center gap-3"
        >
          <NeonButton variant="ghost" size="md" onClick={shareOnX} className="flex items-center gap-2">
            <Share2 size={15} />
            Share on X
          </NeonButton>
          <NeonButton variant="solid" size="md" onClick={() => navigate('/')}>
            Check Another
          </NeonButton>
        </motion.div>
      </div>
    </div>
  );
}
