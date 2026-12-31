import test from "node:test"; import assert from "node:assert/strict";
import { sma, ema, rsi, bollinger, runBacktest, smaCrossover, parseCandlesCsv } from "../src/index.js";
test("sma and ema align with input", () => {
  assert.deepEqual(sma([1,2,3,4], 2), [null,1.5,2.5,3.5]);
  assert.equal(ema([1,2,3,4], 2).length, 4);
});
test("rsi is 100 for a strictly rising series", () => {
  const values = Array.from({length:30},(_,i)=>i+1);
  assert.equal(rsi(values,14).at(-1), 100);
});
test("bollinger upper band is above lower band", () => {
  const { upper, lower } = bollinger(Array.from({length:40},(_,i)=>100+Math.sin(i)*5),20,2);
  assert.ok(upper.at(-1) > lower.at(-1));
});
test("backtest runs and reports metrics", () => {
  const candles = Array.from({length:120},(_,i)=>{ const c=100+i*0.5+Math.sin(i/5)*3;
    return {time:i,open:c,high:c+1,low:c-1,close:c,volume:100}; });
  const result = runBacktest(candles, smaCrossover(5,20));
  assert.equal(result.equityCurve.length, 120);
  assert.ok(Number.isFinite(result.metrics.finalEquity));
});
test("csv parser validates columns", () => {
  const rows = parseCandlesCsv("date,open,high,low,close,volume\n2026-01-01,10,12,9,11,500");
  assert.equal(rows[0].close, 11);
  assert.throws(() => parseCandlesCsv("open,close\n1,2"), /missing column/);
});
