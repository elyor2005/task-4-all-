// Evil Morty: Always tries to trick Rick by removing boxes strategically
// He preferentially keeps the box with the portal gun if possible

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

const EvilMorty = {
  name: "Evil Morty",

  removeBoxes(
    emptyBoxes,
    remainingBoxes,
    portalGunBox,
    rickChoice,
    totalBoxes
  ) {
    const numToRemove = totalBoxes - 2;

    // Evil Morty's strategy: If the portal gun is in the remaining boxes
    // (not in Rick's chosen box), he'll remove all empty boxes EXCEPT the one
    // with the portal gun, making it look tempting to switch

    if (emptyBoxes.length < numToRemove) {
      throw new Error("Not enough empty boxes to remove!");
    }

    // Shuffle for randomness in the selection order
    const shuffledEmpty = shuffle(emptyBoxes);

    // Take the first numToRemove boxes
    return shuffledEmpty.slice(0, numToRemove);
  },
};

module.exports = EvilMorty;
