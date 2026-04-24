const ROWS = 3;
const COLS = 3;
const MAX_LINES = 3;

const SYMBOLS_COUNT = {
  A: 2,
  B: 4,
  C: 6,
  D: 8,
};

const SYMBOL_VALUES = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const formatCurrency = (cents) => currencyFormatter.format(cents / 100);

const parseMoneyToCents = (value) => {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    return null;
  }

  return Math.round(Number(value) * 100);
};

const deposit = async (io) => {
  while (true) {
    const input = (await io.ask("Enter a deposit amount: ")).trim();
    const depositAmount = parseMoneyToCents(input);

    if (depositAmount === null || depositAmount <= 0) {
      io.print("Invalid deposit amount. Enter a positive value with up to 2 decimals.");
      continue;
    }

    return depositAmount;
  }
};

const getNumberOfLines = async (io) => {
  while (true) {
    const input = (await io.ask(`Enter the number of lines to bet on (1-${MAX_LINES}): `)).trim();
    const numberOfLines = Number(input);

    if (
      !Number.isInteger(numberOfLines) ||
      numberOfLines <= 0 ||
      numberOfLines > MAX_LINES
    ) {
      io.print("Invalid number of lines. Choose a whole number between 1 and 3.");
      continue;
    }

    return numberOfLines;
  }
};

const getBet = async (io, balance, lines) => {
  while (true) {
    const maxBetPerLine = Math.floor(balance / lines);
    const input = (await io.ask(`Enter the bet per line (max ${formatCurrency(maxBetPerLine)}): `)).trim();
    const betAmount = parseMoneyToCents(input);

    if (betAmount === null || betAmount <= 0) {
      io.print("Invalid bet. Enter a positive value with up to 2 decimals.");
      continue;
    }

    if (betAmount > maxBetPerLine) {
      io.print("Invalid bet. That total wager is more than your balance.");
      continue;
    }

    return betAmount;
  }
};

const spin = () => {
  const symbols = [];

  for (const [symbol, count] of Object.entries(SYMBOLS_COUNT)) {
    for (let i = 0; i < count; i += 1) {
      symbols.push(symbol);
    }
  }

  const reels = [];

  for (let i = 0; i < COLS; i += 1) {
    reels.push([]);
    const reelSymbols = [...symbols];

    for (let j = 0; j < ROWS; j += 1) {
      const selectedIndex = Math.floor(Math.random() * reelSymbols.length);
      const selectedSymbol = reelSymbols[selectedIndex];

      reels[i].push(selectedSymbol);
      reelSymbols.splice(selectedIndex, 1);
    }
  }

  return reels;
};

const transpose = (reels) => {
  const rows = [];

  for (let i = 0; i < ROWS; i += 1) {
    rows.push([]);

    for (let j = 0; j < COLS; j += 1) {
      rows[i].push(reels[j][i]);
    }
  }

  return rows;
};

const printRows = (io, rows, lines) => {
  io.print("\n=== RESULT ===");

  rows.forEach((row, index) => {
    const marker = index < lines ? ">" : " ";
    io.print(`${marker} ${row.join(" | ")}`);
  });
};

const getWinnings = (rows, bet, lines) => {
  let winnings = 0;

  for (let row = 0; row < lines; row += 1) {
    const symbols = rows[row];
    const allSame = symbols.every((symbol) => symbol === symbols[0]);

    if (allSame) {
      winnings += bet * SYMBOL_VALUES[symbols[0]];
    }
  }

  return winnings;
};

const askToPlayAgain = async (io) => {
  while (true) {
    const input = (await io.ask("Do you want to play again (y/n)? ")).trim().toLowerCase();

    if (input === "y" || input === "n") {
      return input === "y";
    }

    io.print("Please enter 'y' or 'n'.");
  }
};

const game = async (io, options = {}) => {
  const spinReels = options.spinReels ?? spin;
  let balance = await deposit(io);

  while (balance > 0) {
    io.print(`\nCurrent balance: ${formatCurrency(balance)}`);

    const numberOfLines = await getNumberOfLines(io);
    const bet = await getBet(io, balance, numberOfLines);
    const totalBet = bet * numberOfLines;

    balance -= totalBet;
    io.print(
      `Spinning ${numberOfLines} line(s) with ${formatCurrency(bet)} per line for a total of ${formatCurrency(totalBet)}.`,
    );

    const reels = spinReels();
    const rows = transpose(reels);
    printRows(io, rows, numberOfLines);

    const winnings = getWinnings(rows, bet, numberOfLines);
    balance += winnings;

    io.print(`Winnings: ${formatCurrency(winnings)}`);
    io.print(`Updated balance: ${formatCurrency(balance)}`);

    if (balance <= 0) {
      io.print("You ran out of money!");
      return balance;
    }

    const playAgain = await askToPlayAgain(io);

    if (!playAgain) {
      return balance;
    }
  }

  return balance;
};

module.exports = {
  COLS,
  MAX_LINES,
  ROWS,
  SYMBOLS_COUNT,
  SYMBOL_VALUES,
  formatCurrency,
  game,
  getWinnings,
  parseMoneyToCents,
  spin,
  transpose,
};
