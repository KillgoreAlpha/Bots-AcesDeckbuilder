/**
 * Extract card names from card images using Claude Haiku vision.
 * Scans all card image folders and creates a definitive JSON mapping of
 * cardNumber -> { cardName, type } based on what's actually printed on each card.
 *
 * Usage: ANTHROPIC_API_KEY=sk-ant-... node scripts/extractCardNames.js
 *
 * Output: scripts/extracted-card-names.json
 */

const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

const client = new Anthropic.default({ apiKey: process.env.ANTHROPIC_API_KEY });

const IMAGE_BASE = path.join(__dirname, '../public/card-images');
const OUTPUT_PATH = path.join(__dirname, 'extracted-card-names.json');

const DELAY_MS = 300;

const CARD_DIRS = [
  { dir: 'attacks',     type: 'attack' },
  { dir: 'skills',      type: 'skill' },
  { dir: 'sub-systems', type: 'subSystem' },
  { dir: 'weapons',     type: 'weapon' },
  { dir: 'terrain',     type: 'terrain' },
  { dir: 'extras',      type: 'extra' },
];

const PROMPT =
  'This is a card from a mech combat card game called Bots and Aces. ' +
  'Extract ONLY the card name — the title of the card, usually displayed prominently near the top. ' +
  'Do not include the card number, rank, type, cost, stats, or any other text. ' +
  'Return only the card name as plain text, exactly as printed on the card.';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function extractCardName(imagePath) {
  const ext = path.extname(imagePath).slice(1).toLowerCase();
  const mediaType = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png';
  const imageData = fs.readFileSync(imagePath).toString('base64');

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 64,
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: mediaType, data: imageData } },
        { type: 'text', text: PROMPT },
      ],
    }],
  });

  return response.content[0].text.trim();
}

function getCardImages(dir) {
  const fullDir = path.join(IMAGE_BASE, dir);
  if (!fs.existsSync(fullDir)) return [];
  return fs.readdirSync(fullDir)
    .filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f) && f !== 'PilotDeckBack.png')
    .map(f => ({
      filename: f,
      cardNumber: path.basename(f, path.extname(f)),
      imagePath: path.join(fullDir, f),
    }));
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Set ANTHROPIC_API_KEY before running.');
    process.exit(1);
  }

  // Load existing output so re-runs skip already-processed cards
  const output = fs.existsSync(OUTPUT_PATH)
    ? JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'))
    : {};

  let totalProcessed = 0;
  let totalSkipped = 0;
  let totalErrors = 0;

  for (const { dir, type } of CARD_DIRS) {
    const images = getCardImages(dir);
    if (images.length === 0) {
      console.log(`\n[${dir}] No images found`);
      continue;
    }

    console.log(`\n[${dir}] ${images.length} images`);

    for (const { cardNumber, imagePath } of images) {
      if (output[cardNumber]) {
        console.log(`  ${cardNumber} — already extracted (${output[cardNumber].cardName}), skipping`);
        totalSkipped++;
        continue;
      }

      try {
        process.stdout.write(`  ${cardNumber} — extracting name... `);
        const cardName = await extractCardName(imagePath);
        output[cardNumber] = { cardName, type };
        console.log(`"${cardName}"`);
        totalProcessed++;
      } catch (err) {
        console.log(`ERROR: ${err.message}`);
        output[cardNumber] = { cardName: `ERROR: ${err.message}`, type };
        totalErrors++;
      }

      fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2));
      await sleep(DELAY_MS);
    }
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2));

  console.log('\n─────────────────────────────');
  console.log(`Newly extracted: ${totalProcessed}`);
  console.log(`Already done:    ${totalSkipped}`);
  console.log(`Errors:          ${totalErrors}`);
  console.log(`Output:          ${OUTPUT_PATH}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
