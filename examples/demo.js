import { runBacktest, smaCrossover, rsiMeanReversion, macdTrend } from "../src/index.js";
// Deterministic synthetic market (seeded) so the demo is reproducible.
let seed = 42; const rand = () => (seed = (seed * 1103515245 + 12345) % 2**31) / 2**31;
let price = 100; const candles = [];
for (let i = 0; i < 500; i++) {
  const drift = Math.sin(i / 45) * 0.004;
  const open = price; price = Math.max(1, price * (1 + drift + (rand() - 0.5) * 0.02));
  candles.push({ time: i, open, high: Math.max(open, price) * 1.003, low: Math.min(open, price) * 0.997, close: price, volume: 1000 + rand() * 5000 });
}
for (const [name, strategy] of [["SMA crossover", smaCrossover(10,30)], ["RSI mean reversion", rsiMeanReversion()], ["MACD trend", macdTrend()]]) {
  const { metrics } = runBacktest(candles, strategy, { initialCapital: 100000 });
  console.log(name, JSON.stringify(metrics, null, 2));
}
