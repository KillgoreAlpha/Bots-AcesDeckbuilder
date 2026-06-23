/**
 * Scans extracted-card-text.json and flags entries that appear to be
 * flavor text (no game mechanics) or that mix rules text with flavor text.
 *
 * Outputs scripts/flavor-text-review.json for human review.
 *
 * Usage: node scripts/detectFlavorText.js
 */

const fs = require('fs');
const path = require('path');

const INPUT_PATH  = path.join(__dirname, 'extracted-card-text.json');
const OUTPUT_PATH = path.join(__dirname, 'flavor-text-review.json');

// Keywords that strongly indicate rules text
const RULES_KEYWORDS = [
  'draw', 'scrap', 'predict', 'retrieve', 'recycle', 'repair',
  'weapon', 'bot', 'attack', 'block', 'cooldown', 'increase', 'decrease',
  'damage', 'initiative', 'phase', 'combat', 'turn', 'round', 'hand',
  'deck', 'wreckage', 'pilot', 'sub-system', 'support unit', 'terrain',
  'movement', 'flanking', 'overrun', 'runaway', 'strafing', 'durability',
  'armor', 'activate', 'destroy', 'place', 'target', 'mode', 'requirement',
  'quick-start', 'uptime', 'negate', 'suspend', 'unsuspend', 'keyword',
  'range', 'line of sight', 'tile', 'cover', 'hazard', 'pin',
  'any:', 'action:', 'standby:', 'movement:', 'flip:', 'end:',
  'play at', 'play in', 'detachable',
];

function hasRulesText(text) {
  const lower = text.toLowerCase();
  return RULES_KEYWORDS.some(kw => lower.includes(kw));
}

// Split text into paragraphs, return those that look like flavor
function extractFlavorParagraphs(text) {
  const paragraphs = text.split(/\n\n+/).map(p => p.trim()).filter(Boolean);
  const rules   = [];
  const flavor  = [];

  for (const para of paragraphs) {
    if (hasRulesText(para)) {
      rules.push(para);
    } else {
      flavor.push(para);
    }
  }
  return { rules, flavor };
}

// Also check for trailing flavor on the same paragraph (single newline)
function extractTrailingFlavor(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length <= 1) return null;

  const rulesLines = [];
  const flavorLines = [];
  let inFlavor = false;

  for (const line of lines) {
    if (!inFlavor && !hasRulesText(line) && rulesLines.length > 0) {
      inFlavor = true;
    }
    if (inFlavor) {
      flavorLines.push(line);
    } else {
      rulesLines.push(line);
    }
  }

  if (flavorLines.length === 0) return null;
  return {
    suggestedRulesText: rulesLines.join('\n'),
    flavorLines,
  };
}

const data = JSON.parse(fs.readFileSync(INPUT_PATH, 'utf8'));
const review = {
  pureFlavor: {},   // Entire entry is flavor — suggest setting to null
  mixed: {},        // Contains both rules and flavor — suggest cleaned text
};

for (const [cardType, cards] of Object.entries(data)) {
  for (const [cardNumber, text] of Object.entries(cards)) {
    if (!text) continue;

    const isPurelyFlavor = !hasRulesText(text);

    if (isPurelyFlavor) {
      if (!review.pureFlavor[cardType]) review.pureFlavor[cardType] = {};
      review.pureFlavor[cardType][cardNumber] = {
        extractedText: text,
        suggestedValue: null,
        reason: 'No game mechanics detected — likely flavor text only',
      };
      continue;
    }

    // Check for multi-paragraph mixing
    const { rules, flavor } = extractFlavorParagraphs(text);
    if (flavor.length > 0) {
      if (!review.mixed[cardType]) review.mixed[cardType] = {};
      review.mixed[cardType][cardNumber] = {
        extractedText: text,
        suggestedRulesText: rules.join('\n\n'),
        flavorParagraphs: flavor,
        reason: 'Contains paragraph(s) without game mechanics after rules text',
      };
      continue;
    }

    // Check for trailing single-line flavor
    const trailing = extractTrailingFlavor(text);
    if (trailing) {
      if (!review.mixed[cardType]) review.mixed[cardType] = {};
      review.mixed[cardType][cardNumber] = {
        extractedText: text,
        suggestedRulesText: trailing.suggestedRulesText,
        flavorLines: trailing.flavorLines,
        reason: 'Contains trailing line(s) without game mechanics',
      };
    }
  }
}

fs.writeFileSync(OUTPUT_PATH, JSON.stringify(review, null, 2));

const pureCount  = Object.values(review.pureFlavor).reduce((s, c) => s + Object.keys(c).length, 0);
const mixedCount = Object.values(review.mixed).reduce((s, c) => s + Object.keys(c).length, 0);

console.log(`Pure flavor entries:  ${pureCount}`);
console.log(`Mixed entries:        ${mixedCount}`);
console.log(`Output:               ${OUTPUT_PATH}`);
