export function sma(values, period) {
  if (period <= 0) throw new Error("period must be positive");
  const out = new Array(values.length).fill(null);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}
export function ema(values, period) {
  if (period <= 0) throw new Error("period must be positive");
  const k = 2 / (period + 1), out = new Array(values.length).fill(null);
  let prev = null;
  for (let i = 0; i < values.length; i++) {
    prev = prev === null ? values[i] : values[i] * k + prev * (1 - k);
    if (i >= period - 1) out[i] = prev;
  }
  return out;
}
export function rsi(values, period = 14) {
  const out = new Array(values.length).fill(null);
  if (values.length <= period) return out;
  let gain = 0, loss = 0;
  for (let i = 1; i <= period; i++) {
    const d = values[i] - values[i - 1];
    if (d > 0) gain += d; else loss -= d;
  }
  gain /= period; loss /= period;
  out[period] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
  for (let i = period + 1; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    gain = (gain * (period - 1) + Math.max(d, 0)) / period;
    loss = (loss * (period - 1) + Math.max(-d, 0)) / period;
    out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
  }
  return out;
}
export function macd(values, fast = 12, slow = 26, signalPeriod = 9) {
  const f = ema(values, fast), s = ema(values, slow);
  const line = values.map((_, i) => (f[i] === null || s[i] === null ? null : f[i] - s[i]));
  const compact = line.filter(v => v !== null);
  const sigCompact = ema(compact, signalPeriod);
  const signal = new Array(values.length).fill(null);
  const histogram = new Array(values.length).fill(null);
  let j = 0;
  for (let i = 0; i < values.length; i++) {
    if (line[i] === null) continue;
    signal[i] = sigCompact[j];
    if (signal[i] !== null) histogram[i] = line[i] - signal[i];
    j++;
  }
  return { line, signal, histogram };
}
export function bollinger(values, period = 20, multiplier = 2) {
  const mid = sma(values, period);
  const upper = new Array(values.length).fill(null);
  const lower = new Array(values.length).fill(null);
  for (let i = period - 1; i < values.length; i++) {
    const slice = values.slice(i - period + 1, i + 1);
    const variance = slice.reduce((a, v) => a + (v - mid[i]) ** 2, 0) / period;
    const sd = Math.sqrt(variance);
    upper[i] = mid[i] + multiplier * sd;
    lower[i] = mid[i] - multiplier * sd;
  }
  return { middle: mid, upper, lower };
}
export function atr(candles, period = 14) {
  const out = new Array(candles.length).fill(null);
  const trs = candles.map((c, i) => i === 0 ? c.high - c.low :
    Math.max(c.high - c.low, Math.abs(c.high - candles[i-1].close), Math.abs(c.low - candles[i-1].close)));
  const avg = sma(trs, period);
  for (let i = 0; i < candles.length; i++) out[i] = avg[i];
  return out;
}
