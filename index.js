export { freeCurveProgress } from './lib/free.js';
import { call, addr, API, KEY_URL, MemecoinApiError } from './lib/client.js';
import { usd, pct, num, short, ago, yes, table } from './lib/format.js';
export { API, KEY_URL, MemecoinApiError };
export const USAGE = 'Usage: pumpfun-bonding-curve <mint> [--json]';

/** Curve progress for one coin, read from chain (pump.fun, LetsBonk and other decoded pads). */
export const curveProgress = (mint, o = {}) => call('/v1/memecoin/token/' + addr(mint, 'mint') + '/curve/progress', o);

export function view(d) {
  if (!d.decoded) return d.mint + '\nCurve not readable on this launchpad: ' + (d.reason || 'unknown');
  const pctDone = Math.min(100, Math.max(0, d.progress_pct || 0));
  const bar = '#'.repeat(Math.round(pctDone / 5)).padEnd(20, '.');
  return [
    d.mint + '  (' + (d.pad_name || d.pad) + ')',
    '[' + bar + '] ' + num(d.progress_pct, 1) + '%',
    d.graduated ? 'Graduated: it trades in a real pool now.' : 'Raised ' + num(d.quote_raised) + ' ' + (d.quote || 'SOL') + ', ' + num(d.quote_to_graduate) + ' more to graduate.',
  ].join('\n');
}

export async function run(args) {
  if (args.free) { if (!args._[0]) throw new Error(USAGE); const { freeCurveProgress } = await import('./lib/free.js'); const data = await freeCurveProgress(args._[0]); return { data, text: view(data) }; }
  if (!args._[0]) throw new Error(USAGE);
  const data = await curveProgress(args._[0]);
  return { data, text: view(data) };
}
