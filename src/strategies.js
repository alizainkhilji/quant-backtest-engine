import { sma, rsi, macd } from "./indicators.js";
export function smaCrossover(fast = 10, slow = 30) {
  return candles => {
    const closes = candles.map(c => c.close);
    const f = sma(closes, fast), s = sma(closes, slow);
    return closes.map((_, i) => (f[i] !== null && s[i] !== null && f[i] > s[i]) ? 1 : 0);
  };
}
export function rsiMeanReversion(period = 14, oversold = 30, exitLevel = 55) {
  return candles => {
    const values = rsi(candles.map(c => c.close), period);
    let position = 0;
    return values.map(v => {
      if (v !== null && position === 0 && v < oversold) position = 1;
      else if (v !== null && position === 1 && v > exitLevel) position = 0;
      return position;
    });
  };
}
export function macdTrend() {
  return candles => {
    const { line, signal } = macd(candles.map(c => c.close));
    return line.map((v, i) => (v !== null && signal[i] !== null && v > signal[i]) ? 1 : 0);
  };
}
