import chalk from 'chalk';
import Table from 'cli-table3';

function rsiColor(rsi) {
  if (rsi <= 30) return chalk.cyan.bold;
  if (rsi >= 70) return chalk.red.bold;
  if (rsi <= 40) return chalk.cyan;
  if (rsi >= 60) return chalk.yellow;
  return chalk.white;
}

function formatNum(value, decimals = 4) {
  if (value == null || Number.isNaN(value)) return chalk.gray('—');
  const abs = Math.abs(value);
  const d = abs >= 1000 ? 2 : abs >= 1 ? 4 : 6;
  return value.toFixed(Math.min(d, decimals));
}

function trendArrow(ema10, ema50) {
  if (ema10 == null || ema50 == null) return chalk.gray('—');
  return ema10 > ema50 ? chalk.green('▲ bull') : chalk.red('▼ bear');
}

function buildTable(title, rows, accent) {
  const table = new Table({
    head: [
      chalk.gray('#'),
      chalk.white.bold('Symbol'),
      chalk.white.bold('RSI 4H'),
      chalk.white.bold('EMA10'),
      chalk.white.bold('EMA50'),
      chalk.white.bold('Mom 4H'),
      chalk.white.bold('Close'),
      chalk.white.bold('Trend'),
    ].map((h) => accent(h)),
    style: { head: [], border: ['gray'] },
    chars: {
      top: '─',
      'top-mid': '┬',
      'top-left': '┌',
      'top-right': '┐',
      bottom: '─',
      'bottom-mid': '┴',
      'bottom-left': '└',
      'bottom-right': '┘',
      left: '│',
      'left-mid': '├',
      mid: '─',
      'mid-mid': '┼',
      right: '│',
      'right-mid': '┤',
      middle: '│',
    },
  });

  rows.forEach((row, i) => {
    const color = rsiColor(row.rsi);
    table.push([
      chalk.gray(String(i + 1).padStart(2, '0')),
      chalk.white.bold(row.symbol),
      color(formatNum(row.rsi, 2)),
      formatNum(row.ema10),
      formatNum(row.ema50),
      row.mom >= 0 ? chalk.green(formatNum(row.mom)) : chalk.red(formatNum(row.mom)),
      formatNum(row.close),
      trendArrow(row.ema10, row.ema50),
    ]);
  });

  return `\n${accent(title)}\n${table.toString()}`;
}

export function renderResults({ oversold, overbought, total, scanned }) {
  const header = [
    '',
    chalk.bold.cyan('  ╔══════════════════════════════════════════════════════╗'),
    chalk.bold.cyan('  ║') + chalk.bold.white('     BYBIT PERP SCANNER  ·  TradingView 4H RSI     ') + chalk.bold.cyan('║'),
    chalk.bold.cyan('  ╚══════════════════════════════════════════════════════╝'),
    '',
    chalk.gray(`  Scanned ${chalk.white(scanned)} / ${chalk.white(total)} Bybit .P pairs  ·  RSI|240  EMA10|240  EMA50|240  Mom|240`),
    '',
  ].join('\n');

  const oversoldBlock = buildTable(
    '  ◈ TOP OVERSOLD  (lowest RSI — potential bounce zone)',
    oversold,
    chalk.cyan,
  );

  const overboughtBlock = buildTable(
    '  ◈ TOP OVERBOUGHT  (highest RSI — potential pullback zone)',
    overbought,
    chalk.red,
  );

  const footer = [
    '',
    chalk.gray('  RSI < 30 = oversold territory   ·   RSI > 70 = overbought territory'),
    chalk.gray('  Not financial advice. DYOR.'),
    '',
  ].join('\n');

  return header + oversoldBlock + overboughtBlock + footer;
}
