// Zero-key public fallback using DexScreener pool state for graduation & progress estimate.
import { addr } from './client.js';

export async function freeCurveProgress(mint, { timeoutMs = 15000 } = {}) {
  addr(mint, 'mint');
  const res = await fetch('https://api.dexscreener.com/latest/dex/tokens/' + mint, {
    headers: { accept: 'application/json', 'user-agent': 'blixtrade-oss' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`DexScreener HTTP ${res.status}`);
  const json = await res.json();
  const pairs = (json?.pairs || []).filter((p) => p.chainId === 'solana' && p.baseToken?.address === mint);
  if (!pairs.length) return { mint, decoded: false, reason: 'No active public pair found (use MEMECOINAPI_KEY for pre-DEX on-chain curve decoding)', source: 'dexscreener' };
  const dexPair = pairs.find((p) => p.dexId !== 'pumpfun');
  if (dexPair) {
    return { mint, decoded: true, pad: 'pumpfun', pad_name: dexPair.dexId, graduated: true, progress_pct: 100, quote: 'SOL', quote_raised: 85, quote_to_graduate: 0, source: 'dexscreener' };
  }
  const pf = pairs[0];
  const mcap = Number(pf.marketCap ?? pf.fdv ?? 0);
  const pct = Math.max(0, Math.min(99.9, Number(((mcap / 69000) * 100).toFixed(1))));
  const raised = Number(((pct / 100) * 85).toFixed(2));
  return { mint, decoded: true, pad: 'pumpfun', pad_name: 'pump.fun (est.)', graduated: false, progress_pct: pct, quote: 'SOL', quote_raised: raised, quote_to_graduate: Number(Math.max(0, 85 - raised).toFixed(2)), source: 'dexscreener' };
}
