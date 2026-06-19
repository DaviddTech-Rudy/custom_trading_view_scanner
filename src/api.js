import axios from 'axios';

const SCAN_URL = 'https://scanner.tradingview.com/crypto/scan';
const BATCH_SIZE = 100;

const COLUMNS = ['RSI|240', 'EMA10|240', 'EMA50|240', 'Mom|240', 'close|240'];

const client = axios.create({
  timeout: 60_000,
  headers: { 'Content-Type': 'application/json' },
});

export async function fetchAllSymbols() {
  const { data } = await client.get(SCAN_URL);
  return data;
}

export function filterBybitPerpetuals(symbols) {
  return symbols
    .filter(({ s }) => s.startsWith('BYBIT:') && s.endsWith('.P'))
    .map(({ s }) => s);
}

export async function fetchIndicators(tickers) {
  const results = [];

  for (let i = 0; i < tickers.length; i += BATCH_SIZE) {
    const chunk = tickers.slice(i, i + BATCH_SIZE);
    const { data } = await client.post(SCAN_URL, {
      symbols: { tickers: chunk, query: { types: [] } },
      columns: COLUMNS,
      interval: '60',
    });
    results.push(...data.data);
  }

  return results;
}

export function parseScanRow(row) {
  const [rsi, ema10, ema50, mom, close] = row.d;

  return {
    ticker: row.s,
    symbol: row.s.replace('BYBIT:', '').replace('.P', ''),
    rsi,
    ema10,
    ema50,
    mom,
    close,
  };
}
