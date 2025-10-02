#!/usr/bin/env node

const fs = require("fs");
const readline = require("readline");
const crypto = require("crypto");

// Provably Fair, Secure Random Generator
class SecureRandom {
  static getRandomInt(max) {
    const randomBytes = crypto.randomBytes(4);
    const randomValue = randomBytes.readUInt32BE(0);
    return randomValue % max;
  }
}

// Game Statistics
class GameStats {
  constructor() {
    this.totalGames = 0;
    this.rickWins = 0;
    this.mortyWins = 0;
    this.keepWins = 0;
    this.switchWins = 0;
    this.keepTotal = 0;
    this.switchTotal = 0;
  }

  recordGame(rickWon, switched) {
    this.totalGames++;
    if (rickWon) {
      this.rickWins++;
      if (switched) this.switchWins++;
      else this.keepWins++;
    } else {
      this.mortyWins++;
    }

    if (switched) this.switchTotal++;
    else this.keepTotal++;
  }

  display() {
    console.log("\n=== GAME STATISTICS ===");
    console.log(`Total Games: ${this.totalGames}`);
    console.log(
      `Rick Wins: ${this.rickWins} (${this.getPercentage(this.rickWins)}%)`
    );
    console.log(
      `Morty Wins: ${this.mortyWins} (${this.getPercentage(this.mortyWins)}%)`
    );
    console.log("\n--- Strategy Analysis ---");
    console.log(
      `Keep Strategy: ${this.keepWins}/${
        this.keepTotal
      } wins (${this.getStrategyPercentage(this.keepWins, this.keepTotal)}%)`
    );
    console.log(
      `Switch Strategy: ${this.switchWins}/${
        this.switchTotal
      } wins (${this.getStrategyPercentage(
        this.switchWins,
        this.switchTotal
      )}%)`
    );
    console.log("======================\n");
  }

  getPercentage(value) {
    return this.totalGames > 0
      ? ((value / this.totalGames) * 100).toFixed(2)
      : 0;
  }

  getStrategyPercentage(wins, total) {
    return total > 0 ? ((wins / total) * 100).toFixed(2) : 0;
  }
}

// Game Engine
class RickVsMortyGame {
  constructor(boxCount, mortyBehavior) {
    this.boxCount = boxCount;
    this.mortyBehavior = mortyBehavior;
    this.stats = new GameStats();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  }

  async playRound() {
    console.log("\n" + "=".repeat(50));
    console.log("NEW ROUND");
    console.log("=".repeat(50));

    // Step 1: Morty hides the portal gun
    const portalGunBox = SecureRandom.getRandomInt(this.boxCount);
    console.log(
      `\nMorty has hidden the portal gun in one of ${this.boxCount} boxes...`
    );

    // Step 2: Rick chooses a box
    const rickChoice = await this.getRickChoice();
    if (rickChoice === null) return false; // User wants to quit

    console.log(`\nRick chose box ${rickChoice + 1}`);

    // Step 3: Morty removes boxes
    const remainingBoxes = this.getRemainingBoxes(rickChoice);
    const emptyBoxes = remainingBoxes.filter((box) => box !== portalGunBox);

    console.log(
      `\nMorty is examining the ${remainingBoxes.length} remaining boxes...`
    );

    const boxesToRemove = this.mortyBehavior.removeBoxes(
      emptyBoxes,
      remainingBoxes,
      portalGunBox,
      rickChoice,
      this.boxCount
    );

    if (boxesToRemove.length !== this.boxCount - 2) {
      throw new Error(
        `Morty must remove exactly ${this.boxCount - 2} boxes, but removed ${
          boxesToRemove.length
        }`
      );
    }

    console.log(
      `Morty removes boxes: ${boxesToRemove.map((b) => b + 1).join(", ")}`
    );

    const finalBoxes = [
      rickChoice,
      ...remainingBoxes.filter((box) => !boxesToRemove.includes(box)),
    ];
    const otherBox = finalBoxes.find((box) => box !== rickChoice);

    console.log(
      `\nTwo boxes remain: Box ${rickChoice + 1} (your choice) and Box ${
        otherBox + 1
      }`
    );

    // Step 4: Rick decides to keep or switch
    const switched = await this.getRickDecision(rickChoice, otherBox);
    if (switched === null) return false; // User wants to quit

    const finalChoice = switched ? otherBox : rickChoice;

    // Step 5: Reveal result
    const rickWon = finalChoice === portalGunBox;

    console.log("\n" + "=".repeat(50));
    if (rickWon) {
      console.log("🎉 RICK WINS! The portal gun was in the box!");
    } else {
      console.log("💀 MORTY WINS! The box was empty!");
    }
    console.log(`The portal gun was in box ${portalGunBox + 1}`);
    console.log("=".repeat(50));

    this.stats.recordGame(rickWon, switched);

    return true;
  }

  getRemainingBoxes(rickChoice) {
    const remaining = [];
    for (let i = 0; i < this.boxCount; i++) {
      if (i !== rickChoice) remaining.push(i);
    }
    return remaining;
  }

  getRickChoice() {
    return new Promise((resolve) => {
      this.rl.question(
        `\nChoose a box (1-${this.boxCount}) or 'q' to quit: `,
        (answer) => {
          answer = answer.trim().toLowerCase();

          if (answer === "q" || answer === "quit") {
            resolve(null);
            return;
          }

          const choice = parseInt(answer);
          if (isNaN(choice) || choice < 1 || choice > this.boxCount) {
            console.log(
              `\n❌ Invalid choice! Please enter a number between 1 and ${this.boxCount}.`
            );
            resolve(this.getRickChoice());
          } else {
            resolve(choice - 1); // Convert to 0-indexed
          }
        }
      );
    });
  }

  getRickDecision(rickChoice, otherBox) {
    return new Promise((resolve) => {
      this.rl.question(
        `\nKeep box ${rickChoice + 1} or switch to box ${
          otherBox + 1
        }? (keep/switch/q): `,
        (answer) => {
          answer = answer.trim().toLowerCase();

          if (answer === "q" || answer === "quit") {
            resolve(null);
            return;
          }

          if (answer === "keep" || answer === "k") {
            resolve(false);
          } else if (answer === "switch" || answer === "s") {
            resolve(true);
          } else {
            console.log(
              "\n❌ Invalid choice! Please enter 'keep' or 'switch'."
            );
            resolve(this.getRickDecision(rickChoice, otherBox));
          }
        }
      );
    });
  }

  async play() {
    console.log("\n🌀 RICK VS MORTY: THE PROBABILITY GAME 🌀");
    console.log(`Playing with ${this.boxCount} boxes`);
    console.log(`Morty behavior: ${this.mortyBehavior.name || "Custom"}`);

    let continueGame = true;
    while (continueGame) {
      continueGame = await this.playRound();

      if (continueGame) {
        this.stats.display();
        const playAgain = await this.askPlayAgain();
        if (!playAgain) continueGame = false;
      }
    }

    console.log("\n👋 Thanks for playing!");
    this.stats.display();
    this.rl.close();
  }

  askPlayAgain() {
    return new Promise((resolve) => {
      this.rl.question("\nPlay another round? (y/n): ", (answer) => {
        answer = answer.trim().toLowerCase();
        if (answer === "y" || answer === "yes") {
          resolve(true);
        } else if (answer === "n" || answer === "no") {
          resolve(false);
        } else {
          console.log("Please enter 'y' or 'n'.");
          resolve(this.askPlayAgain());
        }
      });
    });
  }
}

// Main function
async function main() {
  try {
    // Validate command-line arguments
    if (process.argv.length !== 4) {
      console.error("\n❌ ERROR: Invalid number of arguments!\n");
      console.error("USAGE: node game.js <box_count> <morty_file>\n");
      console.error("EXAMPLE: node game.js 5 evil_morty.js\n");
      console.error("WHERE:");
      console.error(
        "  <box_count>  : Number of boxes (must be greater than 2)"
      );
      console.error(
        "  <morty_file> : Path to JavaScript file containing Morty behavior\n"
      );
      process.exit(1);
    }

    const boxCount = parseInt(process.argv[2]);
    const mortyFile = process.argv[3];

    // Validate box count
    if (isNaN(boxCount)) {
      console.error("\n❌ ERROR: Box count must be a number!\n");
      console.error(`You provided: "${process.argv[2]}"\n`);
      console.error("EXAMPLE: node game.js 5 evil_morty.js\n");
      process.exit(1);
    }

    if (boxCount <= 2) {
      console.error("\n❌ ERROR: Box count must be greater than 2!\n");
      console.error(`You provided: ${boxCount}\n`);
      console.error("The game needs at least 3 boxes to work properly.");
      console.error("EXAMPLE: node game.js 5 evil_morty.js\n");
      process.exit(1);
    }

    // Load Morty behavior file
    if (!fs.existsSync(mortyFile)) {
      console.error("\n❌ ERROR: Morty behavior file not found!\n");
      console.error(`File: "${mortyFile}"\n`);
      console.error(
        "Please provide a valid path to a JavaScript file containing Morty behavior."
      );
      console.error("EXAMPLE: node game.js 5 evil_morty.js\n");
      process.exit(1);
    }

    let mortyBehavior;
    try {
      const mortyModule = require(require("path").resolve(mortyFile));
      mortyBehavior = mortyModule.default || mortyModule;

      if (typeof mortyBehavior.removeBoxes !== "function") {
        throw new Error("Morty behavior must have a removeBoxes() function");
      }
    } catch (error) {
      console.error("\n❌ ERROR: Failed to load Morty behavior file!\n");
      console.error(`File: "${mortyFile}"`);
      console.error(`Reason: ${error.message}\n`);
      console.error(
        "Make sure the file exports an object with a removeBoxes() function.\n"
      );
      process.exit(1);
    }

    // Start the game 
    const game = new RickVsMortyGame(boxCount, mortyBehavior);
    await game.play();
  } catch (error) {
    console.error("\n❌ UNEXPECTED ERROR:\n");
    console.error(error.message);
    console.error("\nPlease check your inputs and try again.\n");
    process.exit(1);
  }
}

// Run the game
main();
