export function parseCandlesCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const header = lines[0].split(",").map(h => h.trim().toLowerCase());
  const idx = name => header.indexOf(name);
  const required = ["open","high","low","close"];
  for (const name of required) if (idx(name) === -1) throw new Error(`missing column: ${name}`);
  return lines.slice(1).filter(Boolean).map((line, n) => {
    const cols = line.split(",");
    const candle = {
      time: idx("time") >= 0 ? cols[idx("time")] : (idx("date") >= 0 ? cols[idx("date")] : n),
      open: Number(cols[idx("open")]), high: Number(cols[idx("high")]),
      low: Number(cols[idx("low")]), close: Number(cols[idx("close")]),
      volume: idx("volume") >= 0 ? Number(cols[idx("volume")]) : 0
    };
    if ([candle.open,candle.high,candle.low,candle.close].some(v => !Number.isFinite(v)))
      throw new Error(`invalid numeric value on CSV row ${n + 2}`);
    return candle;
  });
}
