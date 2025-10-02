// Random Morty: Completely unpredictable
// Sometimes helps Rick, sometimes tricks him

const crypto = require("crypto");

function secureRandomInt(max) {
  const randomBytes = crypto.randomBytes(4);
  const randomValue = randomBytes.readUInt32BE(0);
  return randomValue % max;
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const RandomMorty = {
  name: "Random Morty (C-137 Variant)",

  removeBoxes(
    emptyBoxes,
    remainingBoxes,
    portalGunBox,
    rickChoice,
    totalBoxes
  ) {
    const numToRemove = totalBoxes - 2;

    // Random Morty uses a coin flip to decide his strategy
    const strategy = secureRandomInt(2);

    if (emptyBoxes.length < numToRemove) {
      throw new Error("Not enough empty boxes to remove!");
    }

    if (strategy === 0) {
      // Strategy 1: Remove from the left
      return emptyBoxes.slice(0, numToRemove);
    } else {
      // Strategy 2: Remove randomly
      const shuffledEmpty = shuffle(emptyBoxes);
      return shuffledEmpty.slice(0, numToRemove);
    }
  },
};

module.exports = RandomMorty;
