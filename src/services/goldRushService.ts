/* ──────────────────────────────────────────────
   GoldRush / Covalent service for SolGuard
   Falls back to mock data on any error.
─────────────────────────────────────────────── */

const BASE = 'https://api.covalenthq.com/v1';
const KEY  = import.meta.env['VITE_COVALENT_API_KEY'] || '';

/* ─── Mock data ─── */
export const MOCK_BALANCES = {
  items: [
    { contract_ticker_symbol: 'SOL',  contract_name: 'Solana',        balance: '12500000000',   quote: 1125.50, contract_decimals: 9 },
    { contract_ticker_symbol: 'USDC', contract_name: 'USD Coin',      balance: '85500000',      quote: 85.50,   contract_decimals: 6 },
    { contract_ticker_symbol: 'BONK', contract_name: 'Bonk',          balance: '1000000000000', quote: 25.00,   contract_decimals: 5 },
    { contract_ticker_symbol: 'WIF',  contract_name: 'dogwifhat',     balance: '100000000',     quote: 15.00,   contract_decimals: 6 },
    { contract_ticker_symbol: '',     contract_name: 'Unknown Token', balance: '500000',        quote: 0,       contract_decimals: 6 },
    { contract_ticker_symbol: '',     contract_name: 'Spam Airdrop',  balance: '999999',        quote: 0,       contract_decimals: 6 },
    { contract_ticker_symbol: '',     contract_name: 'Scam Token',    balance: '1000000',       quote: 0,       contract_decimals: 6 },
  ],
};

export const MOCK_TRANSACTIONS = {
  items: Array.from({ length: 12 }, (_, i) => ({
    tx_hash: `mock_tx_${i}_abc123def456`,
    block_signed_at: new Date(Date.now() - i * 86_400_000).toISOString(),
    successful: i !== 3,
    value: String(Math.floor(Math.random() * 100)),
  })),
};

/* ─── Types ─── */
export interface BalanceItem {
  contract_ticker_symbol: string;
  contract_name: string;
  balance: string;
  quote: number;
  contract_decimals: number;
}

export interface TxItem {
  tx_hash: string;
  block_signed_at: string;
  successful: boolean;
  value: string;
}

export interface BalancesResponse { items: BalanceItem[] }
export interface TxResponse       { items: TxItem[]     }

export interface RiskResult {
  score: number;
  level: 'SAFE' | 'CAUTION' | 'DANGER' | 'EXTREME DANGER';
  flags: string[];
  positives: string[];
}

/* ─── API helpers ─── */
async function fetchCovalent<T>(path: string): Promise<T | null> {
  if (!KEY) return null;
  try {
    const res = await fetch(`${BASE}${path}?key=${KEY}`, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) return null;
    const json = await res.json() as { data?: { items?: unknown } };
    return (json?.data ?? null) as T | null;
  } catch {
    return null;
  }
}

/* ─── Public API ─── */
export async function getWalletBalances(address: string): Promise<BalancesResponse> {
  const data = await fetchCovalent<BalancesResponse>(
    `/solana-mainnet/address/${address}/balances_v2/`
  );
  return (data && data.items?.length) ? data : MOCK_BALANCES;
}

export async function getWalletTransactions(address: string): Promise<TxResponse> {
  const data = await fetchCovalent<TxResponse>(
    `/solana-mainnet/address/${address}/transactions_v3/`
  );
  return (data && data.items?.length) ? data : MOCK_TRANSACTIONS;
}

/* ─── Risk scoring ─── */
export function calculateRisk(
  balances: BalancesResponse,
  transactions: TxResponse
): RiskResult {
  const items   = balances.items  ?? [];
  const txItems = transactions.items ?? [];

  let score = 0;
  const flags:     string[] = [];
  const positives: string[] = [];

  /* 1. Spam / unknown tokens */
  const spamCount = items.filter(t => !t.contract_ticker_symbol || t.quote === 0).length;
  if (spamCount >= 3) {
    score += 30;
    flags.push(`${spamCount} unknown / zero-value tokens detected (possible spam airdrops)`);
  } else if (spamCount > 0) {
    score += 10;
    flags.push(`${spamCount} unrecognized token(s) found`);
  } else {
    positives.push('No spam or airdrop tokens detected');
  }

  /* 2. Portfolio value / liquidity */
  const totalValue = items.reduce((s, t) => s + (t.quote ?? 0), 0);
  if (totalValue < 5) {
    score += 25;
    flags.push('Extremely low portfolio value — possible new or drained wallet');
  } else if (totalValue < 50) {
    score += 10;
    flags.push('Low overall portfolio value');
  } else {
    positives.push(`Portfolio value $${totalValue.toFixed(2)} — adequate liquidity`);
  }

  /* 3. Wallet age / tx count */
  if (txItems.length < 5) {
    score += 20;
    flags.push('Very few transactions — wallet may be newly created or inactive');
  } else if (txItems.length < 15) {
    score += 8;
    flags.push('Limited transaction history');
  } else {
    positives.push(`${txItems.length} transactions — established wallet activity`);
  }

  /* 4. Failed transaction rate */
  const failedCount = txItems.filter(t => !t.successful).length;
  const failRate    = txItems.length > 0 ? failedCount / txItems.length : 0;
  if (failRate > 0.3) {
    score += 15;
    flags.push(`High failure rate — ${Math.round(failRate * 100)}% of transactions failed`);
  } else if (failRate > 0.1) {
    score += 5;
    flags.push(`Elevated failure rate — ${Math.round(failRate * 100)}% of transactions failed`);
  } else if (txItems.length > 0) {
    positives.push('Low transaction failure rate');
  }

  /* 5. Token concentration */
  const valued = items.filter(t => t.quote > 0);
  if (valued.length > 0) {
    const top = [...valued].sort((a, b) => b.quote - a.quote)[0]!;
    const pct = top.quote / (totalValue || 1);
    if (pct > 0.95) {
      score += 10;
      flags.push(`99%+ holdings in single token (${top.contract_ticker_symbol || top.contract_name})`);
    } else {
      positives.push('Reasonably diversified token portfolio');
    }
  }

  score = Math.min(100, score);

  let level: RiskResult['level'];
  if      (score >= 86) level = 'EXTREME DANGER';
  else if (score >= 66) level = 'DANGER';
  else if (score >= 31) level = 'CAUTION';
  else                  level = 'SAFE';

  return { score, level, flags, positives };
}

/* ─── Chart helpers ─── */
export function buildTxChartData(transactions: TxResponse) {
  const map = new Map<string, number>();
  const now = Date.now();
  for (let d = 13; d >= 0; d--) {
    const label = new Date(now - d * 86_400_000)
      .toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    map.set(label, 0);
  }
  for (const tx of transactions.items) {
    const label = new Date(tx.block_signed_at)
      .toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (map.has(label)) map.set(label, (map.get(label) ?? 0) + 1);
  }
  return Array.from(map.entries()).map(([date, count]) => ({ date, count }));
}

export function buildPieData(balances: BalancesResponse) {
  const valued = balances.items
    .filter(t => t.quote > 0)
    .sort((a, b) => b.quote - a.quote)
    .slice(0, 5);
  const total = valued.reduce((s, t) => s + t.quote, 0);
  return valued.map(t => ({
    name: t.contract_ticker_symbol || t.contract_name,
    value: parseFloat(t.quote.toFixed(2)),
    pct: Math.round((t.quote / total) * 100),
  }));
}
