/**
 * Applies approved flavor text fixes from flavor-text-review.json
 * to extracted-card-text.json.
 *
 * Usage: node scripts/applyFlavorTextFixes.js
 */

const fs = require('fs');
const path = require('path');

const EXTRACTED_PATH = path.join(__dirname, 'extracted-card-text.json');
const REVIEW_PATH    = path.join(__dirname, 'flavor-text-review.json');

const extracted = JSON.parse(fs.readFileSync(EXTRACTED_PATH, 'utf8'));
const review    = JSON.parse(fs.readFileSync(REVIEW_PATH, 'utf8'));

let changed = 0;

// Pure flavor — set to null
for (const [cardType, cards] of Object.entries(review.pureFlavor || {})) {
  for (const [cardNumber, info] of Object.entries(cards)) {
    if (extracted[cardType] && extracted[cardType][cardNumber] !== undefined) {
      console.log(`NULL  ${cardNumber} [${cardType}]: "${extracted[cardType][cardNumber]}"`);
      extracted[cardType][cardNumber] = null;
      changed++;
    }
  }
}

// Mixed — replace with cleaned rules text
for (const [cardType, cards] of Object.entries(review.mixed || {})) {
  for (const [cardNumber, info] of Object.entries(cards)) {
    if (extracted[cardType] && extracted[cardType][cardNumber] !== undefined) {
      console.log(`CLEAN ${cardNumber} [${cardType}]`);
      console.log(`  WAS: "${extracted[cardType][cardNumber]}"`);
      console.log(`  NOW: "${info.suggestedRulesText}"`);
      extracted[cardType][cardNumber] = info.suggestedRulesText;
      changed++;
    }
  }
}

fs.writeFileSync(EXTRACTED_PATH, JSON.stringify(extracted, null, 2));
console.log(`\n${changed} entries updated → ${EXTRACTED_PATH}`);
