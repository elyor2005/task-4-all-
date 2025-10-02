// Kind Morty: Plays fairly and removes boxes randomly
// He doesn't use any strategy to trick Rick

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

const KindMorty = {
  name: "Kind Morty",

  removeBoxes(
    emptyBoxes,
    remainingBoxes,
    portalGunBox,
    rickChoice,
    totalBoxes
  ) {
    const numToRemove = totalBoxes - 2;

    // Kind Morty just randomly removes empty boxes
    // This simulates the classic Monty Hall problem behavior

    if (emptyBoxes.length < numToRemove) {
      throw new Error("Not enough empty boxes to remove!");
    }

    // Shuffle and take the first numToRemove boxes
    const shuffledEmpty = shuffle(emptyBoxes);
    return shuffledEmpty.slice(0, numToRemove);
  },
};

module.exports = KindMorty;
