const assert = require("node:assert/strict");

const {
  formatCurrency,
  game,
  getWinnings,
  parseMoneyToCents,
  transpose,
} = require("./game");

const createScriptedIo = (inputs) => {
  const outputs = [];
  let inputIndex = 0;

  return {
    io: {
      ask: async (question) => {
        outputs.push(question);

        if (inputIndex >= inputs.length) {
          throw new Error(`Missing scripted input for prompt: ${question}`);
        }

        const answer = inputs[inputIndex];
        inputIndex += 1;
        return answer;
      },
      print: (message = "") => {
        outputs.push(message);
      },
    },
    outputs,
  };
};

const tests = [
  {
    name: "parseMoneyToCents accepts whole numbers and cents",
    run: () => {
      assert.equal(parseMoneyToCents("10"), 1000);
      assert.equal(parseMoneyToCents("10.25"), 1025);
      assert.equal(parseMoneyToCents("0.99"), 99);
    },
  },
  {
    name: "parseMoneyToCents rejects invalid money formats",
    run: () => {
      assert.equal(parseMoneyToCents("-1"), null);
      assert.equal(parseMoneyToCents("2.345"), null);
      assert.equal(parseMoneyToCents("abc"), null);
    },
  },
  {
    name: "transpose converts reels to rows",
    run: () => {
      const reels = [
        ["A", "B", "C"],
        ["D", "E", "F"],
        ["G", "H", "I"],
      ];

      assert.deepEqual(transpose(reels), [
        ["A", "D", "G"],
        ["B", "E", "H"],
        ["C", "F", "I"],
      ]);
    },
  },
  {
    name: "getWinnings only pays across selected lines",
    run: () => {
      const rows = [
        ["A", "A", "A"],
        ["B", "B", "B"],
        ["D", "C", "D"],
      ];

      assert.equal(getWinnings(rows, 100, 1), 500);
      assert.equal(getWinnings(rows, 100, 2), 900);
    },
  },
  {
    name: "game runs a full scripted round with deterministic reels",
    run: async () => {
      const { io, outputs } = createScriptedIo(["10", "2", "1", "n"]);
      const endingBalance = await game(io, {
        spinReels: () => [
          ["A", "B", "C"],
          ["A", "C", "D"],
          ["A", "D", "B"],
        ],
      });

      assert.equal(endingBalance, 1300);
      assert.ok(outputs.includes("Winnings: $5.00"));
      assert.ok(outputs.includes("Updated balance: $13.00"));
    },
  },
  {
    name: "formatCurrency renders cents as USD",
    run: () => {
      assert.equal(formatCurrency(1234), "$12.34");
    },
  },
];

const run = async () => {
  let failures = 0;

  for (const test of tests) {
    try {
      await test.run();
      console.log(`PASS ${test.name}`);
    } catch (error) {
      failures += 1;
      console.error(`FAIL ${test.name}`);
      console.error(error);
    }
  }

  if (failures > 0) {
    process.exitCode = 1;
    return;
  }

  console.log(`All ${tests.length} tests passed.`);
};

run();
