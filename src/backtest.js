export function runBacktest(candles, strategy, options = {}) {
  const { initialCapital = 100000, feeRate = 0.001, slippageRate = 0.0005 } = options;
  if (!Array.isArray(candles) || candles.length === 0) throw new Error("candles must be a non-empty array");
  const signals = strategy(candles);
  if (!Array.isArray(signals) || signals.length !== candles.length)
    throw new Error("strategy must return one signal per candle");
  let cash = initialCapital, units = 0, entry = null;
  const trades = [], equityCurve = [];
  for (let i = 0; i < candles.length; i++) {
    const price = candles[i].close;
    const target = signals[i] > 0 ? 1 : 0;
    if (target === 1 && units === 0) {
      const fill = price * (1 + slippageRate);
      units = (cash * (1 - feeRate)) / fill;
      entry = { index: i, time: candles[i].time ?? i, price: fill, capital: cash };
      cash = 0;
    } else if (target === 0 && units > 0) {
      const fill = price * (1 - slippageRate);
      cash = units * fill * (1 - feeRate);
      trades.push({ entryTime: entry.time, exitTime: candles[i].time ?? i,
        entryPrice: entry.price, exitPrice: fill,
        returnPct: (cash / entry.capital - 1) * 100, profit: cash - entry.capital });
      units = 0; entry = null;
    }
    equityCurve.push(cash + units * price);
  }
  if (units > 0) { // close open position at final price for reporting
    const price = candles.at(-1).close * (1 - slippageRate);
    cash = units * price * (1 - feeRate);
    trades.push({ entryTime: entry.time, exitTime: candles.at(-1).time ?? candles.length - 1,
      entryPrice: entry.price, exitPrice: price,
      returnPct: (cash / entry.capital - 1) * 100, profit: cash - entry.capital });
    equityCurve[equityCurve.length - 1] = cash;
  }
  return { trades, equityCurve, metrics: computeMetrics(equityCurve, trades, initialCapital) };
}
export function computeMetrics(equityCurve, trades, initialCapital) {
  const finalEquity = equityCurve.at(-1);
  let peak = -Infinity, maxDrawdown = 0;
  for (const v of equityCurve) { peak = Math.max(peak, v); maxDrawdown = Math.max(maxDrawdown, (peak - v) / peak); }
  const returns = [];
  for (let i = 1; i < equityCurve.length; i++)
    if (equityCurve[i-1] > 0) returns.push(equityCurve[i] / equityCurve[i-1] - 1);
  const mean = returns.reduce((a,b)=>a+b,0) / (returns.length || 1);
  const sd = Math.sqrt(returns.reduce((a,b)=>a+(b-mean)**2,0) / (returns.length || 1));
  const wins = trades.filter(t => t.profit > 0).length;
  return {
    initialCapital, finalEquity,
    totalReturnPct: (finalEquity / initialCapital - 1) * 100,
    maxDrawdownPct: maxDrawdown * 100,
    sharpeRatio: sd === 0 ? 0 : (mean / sd) * Math.sqrt(252),
    tradeCount: trades.length,
    winRatePct: trades.length ? (wins / trades.length) * 100 : 0
  };
}
