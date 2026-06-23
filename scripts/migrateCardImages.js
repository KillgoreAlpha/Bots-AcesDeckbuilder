#!/usr/bin/env node

/**
 * Card Image Migration Script for Bots and Aces
 *
 * Downloads card images from the external server and organizes them into
 * public/card-images/ subdirectories by card type.
 *
 * Usage: node scripts/migrateCardImages.js [--dry-run]
 */

const fs   = require('fs').promises;
const path = require('path');
const https = require('https');
const http  = require('http');

const BASE_URLS = [
  'https://circuitboardgames.com/alpha/',
  'https://circuitboardgames.com/beta/',
  'https://circuitboardgames.com/charlie/',
];

const LOCAL_BASE_DIR   = path.join(process.cwd(), 'public', 'card-images');
const SUPPORTED_FORMATS = ['png', 'jpg', 'jpeg', 'webp'];

const DIRECTORIES = ['weapons', 'attacks', 'sub-systems', 'skills', 'terrain', 'extras', 'misc'];

// ── Card type resolution (mirrors lib/cardImages.ts) ────────────────────────

function getCardTypeDirectory(cardNumber) {
  if (!cardNumber) return 'misc';

  const prefix     = cardNumber.charAt(0).toUpperCase();
  const numberPart = parseInt(cardNumber.slice(1), 10);

  if (prefix === 'T') return 'terrain';
  if (prefix === 'X') return 'extras';

  if (prefix === 'A') {
    if (numberPart >= 1   && numberPart <= 55)  return 'weapons';
    if (numberPart >= 56  && numberPart <= 139) return 'attacks';
    if (numberPart >= 140 && numberPart <= 175) return 'sub-systems';
    if (numberPart >= 176 && numberPart <= 251) return 'skills';
    if (numberPart >= 252 && numberPart <= 255) return 'sub-systems';
  }

  if (prefix === 'B') {
    if (numberPart >= 1   && numberPart <= 55)  return 'weapons';
    if (numberPart >= 56  && numberPart <= 124) return 'attacks';
    if (numberPart >= 125 && numberPart <= 159) return 'sub-systems';
    if (numberPart === 204 || (numberPart >= 207 && numberPart <= 220)) return 'attacks';
    if (numberPart >= 160 && numberPart <= 251) return 'skills';
  }

  if (prefix === 'C') {
    if (numberPart >= 1   && numberPart <= 55)  return 'weapons';
    if (numberPart >= 56  && numberPart <= 100) return 'attacks';
    if (numberPart >= 125 && numberPart <= 158) return 'sub-systems';
    if (numberPart === 159)                      return 'skills';
    if (numberPart >= 160 && numberPart <= 173) return 'attacks';
    if (numberPart >= 174 && numberPart <= 219) return 'skills';
    if (numberPart >= 220 && numberPart <= 239) return 'attacks';
    if (numberPart >= 240 && numberPart <= 250) return 'skills';
    if (numberPart === 251)                      return 'attacks';
    if (numberPart >= 252 && numberPart <= 253) return 'skills';
  }

  return 'misc';
}

// ── Directory setup ─────────────────────────────────────────────────────────

async function createDirectoryStructure() {
  console.log('Creating directory structure...');
  await fs.mkdir(LOCAL_BASE_DIR, { recursive: true });
  for (const dir of DIRECTORIES) {
    const dirPath = path.join(LOCAL_BASE_DIR, dir);
    await fs.mkdir(dirPath, { recursive: true });
    console.log(`  Created: ${path.relative(process.cwd(), dirPath)}`);
  }
  console.log('Directory structure ready.\n');
}

// ── HTTP download ────────────────────────────────────────────────────────────

function fetchUrl(url) {
  return new Promise((resolve) => {
    const protocol = url.startsWith('https') ? https : http;
    protocol.get(url, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return resolve({ ok: false, statusCode: res.statusCode });
      }
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({ ok: true, buffer: Buffer.concat(chunks) }));
    }).on('error', err => resolve({ ok: false, error: err.message }));
  });
}

async function downloadImage(baseUrl, cardNumber) {
  for (const format of SUPPORTED_FORMATS) {
    const url    = `${baseUrl}${cardNumber}.${format}`;
    const result = await fetchUrl(url);
    if (result.ok) return { ok: true, buffer: result.buffer, format };
  }
  return { ok: false };
}

// ── Per-card migration ───────────────────────────────────────────────────────

async function migrateCardImage(baseUrl, cardNumber, dryRun) {
  const cardTypeDir = getCardTypeDirectory(cardNumber);
  const localDir    = path.join(LOCAL_BASE_DIR, cardTypeDir);

  // Skip if any format already exists locally
  for (const fmt of SUPPORTED_FORMATS) {
    try {
      await fs.access(path.join(localDir, `${cardNumber}.${fmt}`));
      return { ok: true, skipped: true, cardNumber, cardTypeDir };
    } catch { /* not found */ }
  }

  if (dryRun) {
    return { ok: true, skipped: false, dryRun: true, cardNumber, cardTypeDir };
  }

  const result = await downloadImage(baseUrl, cardNumber);
  if (!result.ok) return { ok: false, cardNumber, error: 'not found on server' };

  const localPath = path.join(localDir, `${cardNumber}.${result.format}`);
  await fs.writeFile(localPath, result.buffer);
  return { ok: true, skipped: false, cardNumber, cardTypeDir, format: result.format };
}

// ── Directory listing ────────────────────────────────────────────────────────

async function fetchCardList(baseUrl) {
  const result = await fetchUrl(baseUrl);
  if (!result.ok) {
    console.error(`  Could not fetch directory listing from ${baseUrl}`);
    return [];
  }

  const html = result.buffer.toString('utf8');
  const pattern = /href="([^"]+\.(png|jpg|jpeg|webp))"/gi;
  const cardNumbers = [];
  let match;

  while ((match = pattern.exec(html)) !== null) {
    const filename   = path.basename(match[1]);
    const cardNumber = filename.replace(/\.[^/.]+$/, '');
    if (/^[ABCTX]/i.test(cardNumber)) cardNumbers.push(cardNumber);
  }

  return [...new Set(cardNumbers)]; // deduplicate
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function migrateImages() {
  const dryRun = process.argv.includes('--dry-run');

  console.log(`Bots and Aces Card Image Migration${dryRun ? ' (DRY RUN)' : ''}\n`);

  await createDirectoryStructure();

  const results = [];

  for (const baseUrl of BASE_URLS) {
    console.log(`Scanning: ${baseUrl}`);
    const cardNumbers = await fetchCardList(baseUrl);
    console.log(`  Found ${cardNumbers.length} cards\n`);

    for (const cardNumber of cardNumbers) {
      const result = await migrateCardImage(baseUrl, cardNumber, dryRun);

      if (result.skipped) {
        process.stdout.write(`  [skip] ${cardNumber}\r`);
      } else if (result.dryRun) {
        console.log(`  [dry]  ${cardNumber} → ${result.cardTypeDir}/`);
      } else if (result.ok) {
        console.log(`  [done] ${cardNumber}.${result.format} → ${result.cardTypeDir}/`);
      } else {
        console.log(`  [fail] ${cardNumber}: ${result.error}`);
      }

      results.push(result);
    }
    console.log('');
  }

  // ── Report ──
  const succeeded = results.filter(r => r.ok && !r.skipped && !r.dryRun);
  const skipped   = results.filter(r => r.skipped);
  const failed    = results.filter(r => !r.ok);

  console.log('--- Migration Summary ---');
  console.log(`Downloaded: ${succeeded.length}`);
  console.log(`Skipped   : ${skipped.length}`);
  console.log(`Failed    : ${failed.length}`);

  if (succeeded.length > 0) {
    console.log('\nBy directory:');
    const byDir = {};
    succeeded.forEach(r => { byDir[r.cardTypeDir] = (byDir[r.cardTypeDir] || 0) + 1; });
    Object.entries(byDir).forEach(([dir, n]) => console.log(`  ${dir}: ${n}`));
  }

  if (failed.length > 0) {
    console.log('\nFailed cards:');
    failed.forEach(r => console.log(`  ${r.cardNumber}: ${r.error}`));
  }

  console.log('\nDone!');
}

if (require.main === module) {
  migrateImages().catch(error => {
    console.error('Migration failed:', error.message);
    process.exit(1);
  });
}

module.exports = { migrateImages, getCardTypeDirectory, createDirectoryStructure };
