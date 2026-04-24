const { createInterface } = require("node:readline/promises");
const { stdin, stdout } = require("node:process");
const { game } = require("./game");

const rl = createInterface({
  input: stdin,
  output: stdout,
});

const io = {
  ask: (question) => rl.question(question),
  print: (message = "") => console.log(message),
};

const main = async () => {
  try {
    await game(io);
    io.print("Thanks for playing.");
  } finally {
    rl.close();
  }
};

if (require.main === module) {
  main().catch((error) => {
    console.error("Unexpected error:", error);
    process.exitCode = 1;
  });
}

module.exports = {
  main,
};
