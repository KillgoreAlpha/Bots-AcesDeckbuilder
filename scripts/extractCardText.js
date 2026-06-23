/**
 * Extract effect/rules text from card images using Claude Haiku vision.
 * Only processes cards that have no existing effect text.
 * Outputs results to scripts/extracted-card-text.json for review.
 *
 * Usage: ANTHROPIC_API_KEY=sk-ant-... node scripts/extractCardText.js
 */

const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

const client = new Anthropic.default({ apiKey: process.env.ANTHROPIC_API_KEY });

const SEEDS_PATH = path.join(__dirname, '../prisma/seeds.json');
const OUTPUT_PATH = path.join(__dirname, 'extracted-card-text.json');
const IMAGE_BASE = path.join(__dirname, '../public/card-images');

// ms to wait between API calls — stays well under rate limits
const DELAY_MS = 300;

const CARD_TYPES = [
  { key: 'subSystems',  dir: 'sub-systems', effectField: 'effect' },
  { key: 'skills',      dir: 'skills',       effectField: 'effect' },
  { key: 'weapons',     dir: 'weapons',      effectField: 'effectKeyword' },
  { key: 'attacks',     dir: 'attacks',      effectField: 'effect' },
];

const PROMPT =
  'This is a card from a mech combat card game. Extract only the rules/effect text — ' +
  'the text that describes what the card does. Do not include the card name, stats, cost, ' +
  'type, rank, timing, or flavor text. Return only the effect text as plain text, exactly ' +
  'as printed. If there is no effect text, return the string "NONE".';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function extractText(imagePath) {
  const ext = path.extname(imagePath).slice(1).toLowerCase();
  const mediaType = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png';
  const imageData = fs.readFileSync(imagePath).toString('base64');

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 512,
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: mediaType, data: imageData } },
        { type: 'text', text: PROMPT },
      ],
    }],
  });

  const text = response.content[0].text.trim();
  return text === 'NONE' ? null : text;
}

function findImage(dir, cardNumber) {
  for (const ext of ['png', 'webp', 'jpg', 'jpeg']) {
    const p = path.join(IMAGE_BASE, dir, `${cardNumber}.${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Set ANTHROPIC_API_KEY before running.');
    process.exit(1);
  }

  const seeds = JSON.parse(fs.readFileSync(SEEDS_PATH, 'utf8'));

  // Load existing output so re-runs skip already-processed cards
  const output = fs.existsSync(OUTPUT_PATH)
    ? JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'))
    : {};

  let total = 0;
  let processed = 0;
  let skippedNoImage = 0;
  let errors = 0;

  for (const { key, dir, effectField } of CARD_TYPES) {
    const cards = seeds[key] || [];
    const missing = cards.filter(c => !c[effectField] || c[effectField].trim() === '');

    if (missing.length === 0) {
      console.log(`\n[${key}] All cards already have ${effectField} — skipping`);
      continue;
    }

    console.log(`\n[${key}] ${missing.length} cards missing ${effectField}`);
    if (!output[key]) output[key] = {};

    for (const card of missing) {
      total++;

      // Skip if already extracted in a previous run
      if (output[key][card.cardNumber] !== undefined) {
        console.log(`  ${card.cardNumber} — already extracted, skipping`);
        continue;
      }

      const imagePath = findImage(dir, card.cardNumber);
      if (!imagePath) {
        console.log(`  ${card.cardNumber} — no image found, skipping`);
        output[key][card.cardNumber] = null;
        skippedNoImage++;
        continue;
      }

      try {
        process.stdout.write(`  ${card.cardNumber} (${card.cardName}) — extracting... `);
        const text = await extractText(imagePath);
        output[key][card.cardNumber] = text;
        console.log(text ? `"${text.slice(0, 60)}${text.length > 60 ? '…' : ''}"` : 'NONE');
        processed++;
      } catch (err) {
        console.log(`ERROR: ${err.message}`);
        output[key][card.cardNumber] = `ERROR: ${err.message}`;
        errors++;
      }

      // Save after every card so progress isn't lost on interruption
      fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2));

      await sleep(DELAY_MS);
    }
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2));

  console.log('\n─────────────────────────────');
  console.log(`Total cards processed: ${processed}`);
  console.log(`No image found:        ${skippedNoImage}`);
  console.log(`Errors:                ${errors}`);
  console.log(`Output:                ${OUTPUT_PATH}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
