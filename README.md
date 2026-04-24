# Betting Slot CLI

A small Node.js command-line slot machine game.

## Run

```bash
npm start
```

You can also run it directly with:

```bash
node sample.js
```

## Test

```bash
npm test
```

## What Changed

- Removed the external `prompt-sync` dependency and switched to Node's built-in readline API.
- Fixed the reel selection bug so the chosen symbol is the one removed from the reel pool.
- Restricted line selection to whole numbers between 1 and 3.
- Stored money as cents internally to avoid floating-point rounding issues.
- Split the game engine from the CLI entry point so the logic can be tested directly.
- Cleaned up the terminal output and added clearer balance and wager messages.
