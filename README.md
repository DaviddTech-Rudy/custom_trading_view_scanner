# Custom TradingView Scanner

CLI Node.js tool that scans **Bybit perpetual futures** (`.P` pairs) via the [TradingView crypto scanner API](https://scanner.tradingview.com/crypto/scan).

## What it does

1. **Phase 1** — `GET` the full crypto symbol list and keep only `BYBIT:*.P` tickers.
2. **Phase 2** — `POST` those tickers back to the scanner with 4H (`|240`) columns:
   - `RSI|240`
   - `EMA10|240`
   - `EMA50|240`
   - `Mom|240`
3. **Output** — ranked tables of **top oversold** (lowest RSI) and **top overbought** (highest RSI) pairs.

## Requirements

- Node.js 18+

## Install

```bash
npm install
```

## Run

```bash
npm start
```

Show top 15 on each side:

```bash
npm start -- --top 15
```

Help:

```bash
npm start -- --help
```

## Example output

```
✔ Done — 673 pairs analyzed

  ╔══════════════════════════════════════════════════════╗
  ║     BYBIT PERP SCANNER  ·  TradingView 4H RSI     ║
  ╚══════════════════════════════════════════════════════╝

  ◈ TOP OVERSOLD  (lowest RSI — potential bounce zone)
  ┌────┬──────────┬─────────┬────────┬────────┬─────────┬────────┬─────────┐
  │ #  │ Symbol   │ RSI 4H  │ EMA10  │ EMA50  │ Mom 4H  │ Close  │ Trend   │
  ...

  ◈ TOP OVERBOUGHT  (highest RSI — potential pullback zone)
  ...
```

## Project structure

```
src/
  index.js    CLI entry point
  api.js      TradingView GET/POST + Bybit .P filter
  display.js  Terminal tables and styling
```

## Disclaimer

This tool is for research and education only. It is **not** financial advice. Always do your own research before trading.
