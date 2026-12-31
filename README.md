# Quant Backtest Engine

An event-driven backtesting engine for trading strategies, written in dependency-free JavaScript (Node.js 18+).

> Educational/research software only. Backtest results do not predict future returns and this is not financial advice.

## Features

- **Indicators from scratch** — SMA, EMA, RSI (Wilder smoothing), MACD, Bollinger Bands, ATR
- **Built-in strategies** — SMA crossover, RSI mean reversion, MACD trend
- **Realistic execution model** — percentage fees and slippage on every fill
- **Risk metrics** — total return, maximum drawdown, annualised Sharpe ratio, win rate, trade count
- **CSV candle import** with column validation and clear row-level errors
- **Deterministic demo** with a seeded synthetic market, so results are reproducible
- **Test suite** using the built-in Node test runner — zero dependencies

## Quick start

```bash
npm test
npm run demo
```

## Usage

```js
import { runBacktest, smaCrossover, parseCandlesCsv } from "./src/index.js";
import { readFileSync } from "node:fs";

const candles = parseCandlesCsv(readFileSync("candles.csv", "utf8"));
const { trades, equityCurve, metrics } = runBacktest(candles, smaCrossover(10, 30), {
  initialCapital: 100000,
  feeRate: 0.001,
  slippageRate: 0.0005
});
console.log(metrics);
```

A custom strategy is any function that receives candles and returns one signal per candle (`1` = hold long, `0` = stay in cash).

## Author

**Ali Zain** — Developer from Burewala, Pakistan

- Portfolio: https://alizain.indevs.in
- WhatsApp: https://wa.me/923035559246

For websites, web applications or custom software, contact on WhatsApp. Text and voice notes are both welcome.

## License

MIT — see [LICENSE](LICENSE).
