#!/usr/bin/env node

import chalk from 'chalk';
import ora from 'ora';
import {
  fetchAllSymbols,
  filterBybitPerpetuals,
  fetchIndicators,
  parseScanRow,
} from './api.js';
import { renderResults } from './display.js';

function parseArgs(argv) {
  const args = { top: 10 };

  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--top' && argv[i + 1]) {
      args.top = Math.max(1, parseInt(argv[++i], 10) || 10);
    } else if (argv[i] === '--help' || argv[i] === '-h') {
      args.help = true;
    }
  }

  return args;
}

function showHelp() {
  console.log(`
${chalk.bold.cyan('BYBIT Perp Scanner')} — TradingView crypto scanner CLI

${chalk.bold('Usage:')}
  npm start
  npm start -- --top 15
  node src/index.js --top 20

${chalk.bold('Options:')}
  --top <n>   Number of oversold / overbought pairs to show (default: 10)
  -h, --help  Show this help
`);
}

function rankByRsi(rows, top = 10) {
  const valid = rows.filter((r) => r.rsi != null && !Number.isNaN(r.rsi));
  const sorted = [...valid].sort((a, b) => a.rsi - b.rsi);
  const count = Math.min(sorted.length, top);

  return {
    oversold: sorted.slice(0, count),
    overbought: sorted.slice(-count).reverse(),
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    showHelp();
    return;
  }

  const spinner = ora({ color: 'cyan', text: 'Fetching symbol universe from TradingView…' }).start();

  try {
    const universe = await fetchAllSymbols();
    const tickers = filterBybitPerpetuals(universe.data);

    spinner.text = `Found ${tickers.length} Bybit .P pairs — loading 4H indicators…`;

    const raw = await fetchIndicators(tickers);
    const rows = raw.map(parseScanRow);
    const { oversold, overbought } = rankByRsi(rows, args.top);

    spinner.succeed(chalk.green(`Done — ${rows.length} pairs analyzed`));

    console.log(
      renderResults({
        oversold,
        overbought,
        total: tickers.length,
        scanned: rows.length,
      }),
    );
  } catch (err) {
    spinner.fail(chalk.red('Scan failed'));
    const message = err.response?.data ?? err.message ?? String(err);
    console.error(chalk.red(`\n  ${message}\n`));
    process.exit(1);
  }
}

main();
