#!/usr/bin/env node

/**
 * Card Image Organization Script for Bots and Aces
 *
 * Organizes card images from the card-photos directory into subdirectories
 * based on card type and number ranges.
 *
 * Card numbering system:
 *   Alpha  (A001-A255): Weapons 1-55, Attacks 56-139, Sub-Systems 140-175+252-255, Skills 176-251
 *   Beta   (B001-B251): Weapons 1-55, Attacks 56-124+204+207-220, Sub-Systems 125-159, Skills 160-251
 *   Charlie(C001-C253): Weapons 1-55, Attacks 56-100+160-173+220-239+251, Sub-Systems 125-158, Skills 159+174-218+239-249+251-253
 *   Terrain (T1-T15)
 *   Extras  (X1, X12-0, X14-1, etc.)
 *
 * Usage: node scripts/organizeCardImages.js
 */

const fs = require('fs').promises;
const path = require('path');

const SOURCE_DIR  = path.join(process.cwd(), 'card-photos');
const TARGET_BASE = path.join(process.cwd(), 'public', 'card-images');

function getCardType(cardNumber) {
  if (!cardNumber) return 'unknown';

  const prefix = cardNumber.charAt(0).toUpperCase();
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

  return 'unknown';
}

function extractCardNumber(filename) {
  const nameWithoutExt = path.parse(filename).name;
  // Matches: A/B/C + 3 digits, T + 1-2 digits, X + digits with optional -variant suffix
  const match = nameWithoutExt.match(/^([ABC]\d{3}|T\d{1,2}|X\d+(-\d+)?)$/);
  return match ? match[0] : null;
}

async function ensureDir(dirPath) {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch (error) {
    console.error(`Error creating directory ${dirPath}:`, error.message);
  }
}

async function organizeCardImages(force = false) {
  console.log(`Starting card image organization${force ? ' (force overwrite)' : ''}...`);
  console.log(`Source: ${SOURCE_DIR}`);
  console.log(`Target: ${TARGET_BASE}`);

  try {
    await fs.access(SOURCE_DIR);
  } catch {
    console.error(`Source directory not found: ${SOURCE_DIR}`);
    console.log('Make sure card images are in the card-photos directory first.');
    return;
  }

  const files = await fs.readdir(SOURCE_DIR);
  const imageFiles = files.filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f) && !f.startsWith('.'));

  if (imageFiles.length === 0) {
    console.log('No image files found to organize.');
    return;
  }

  console.log(`Found ${imageFiles.length} image files to process`);

  const stats = { copied: 0, skipped: 0, errors: 0, byType: {}, bySet: {} };

  for (const filename of imageFiles) {
    const cardNumber = extractCardNumber(filename);

    if (!cardNumber) {
      console.log(`  Skipping ${filename} — unrecognized filename format`);
      stats.skipped++;
      continue;
    }

    const cardType = getCardType(cardNumber);

    if (cardType === 'unknown') {
      console.log(`  Skipping ${filename} — unknown type for card number ${cardNumber}`);
      stats.skipped++;
      continue;
    }

    const prefix  = cardNumber.charAt(0);
    const setName = { T: 'Terrain', A: 'Alpha', B: 'Beta', C: 'Charlie', X: 'Extras' }[prefix] ?? 'Unknown';

    const sourceFile = path.join(SOURCE_DIR, filename);
    const targetDir  = path.join(TARGET_BASE, cardType);
    const targetFile = path.join(targetDir, filename);

    if (!force) {
      try {
        await fs.access(targetFile);
        console.log(`  Skipping ${filename} — already in ${cardType}/`);
        stats.skipped++;
        continue;
      } catch {
        // file not yet in target, proceed
      }
    }

    try {
      await ensureDir(targetDir);
      await fs.copyFile(sourceFile, targetFile);
      console.log(`  Copied ${filename} → ${cardType}/ (${setName})`);
      stats.copied++;
      stats.byType[cardType] = (stats.byType[cardType] || 0) + 1;
      stats.bySet[setName]   = (stats.bySet[setName]   || 0) + 1;
    } catch (error) {
      console.error(`  Error copying ${filename}:`, error.message);
      stats.errors++;
    }
  }

  console.log('\n--- Organization Summary ---');
  console.log(`Copied : ${stats.copied}`);
  console.log(`Skipped: ${stats.skipped}`);
  console.log(`Errors : ${stats.errors}`);

  if (Object.keys(stats.byType).length > 0) {
    console.log('\nBy type:');
    for (const [type, count] of Object.entries(stats.byType)) {
      console.log(`  ${type}: ${count}`);
    }
  }

  if (Object.keys(stats.bySet).length > 0) {
    console.log('\nBy set:');
    for (const [set, count] of Object.entries(stats.bySet)) {
      console.log(`  ${set}: ${count}`);
    }
  }

  await copyCardBacks(force);

  console.log('\nDone! Organized images are in public/card-images/');
  console.log('Originals remain in card-photos/ (safe to delete after verification).');
}

async function copyCardBacks(force = false) {
  const backs = [
    { file: 'PilotDeckBack.png', targets: ['attacks', 'skills'] },
    { file: 'SubSystemBack.png', targets: ['sub-systems'] },
    { file: 'TerrainBack.png',   targets: ['terrain'] },
    { file: 'WeaponsBack.png',   targets: ['weapons'] },
  ];

  console.log('\nCopying card back images...');

  for (const { file, targets } of backs) {
    const src = path.join(SOURCE_DIR, file);
    try {
      await fs.access(src);
    } catch {
      console.log(`  Skipping ${file} — not found in ${SOURCE_DIR}`);
      continue;
    }

    for (const target of targets) {
      const destDir  = path.join(TARGET_BASE, target);
      const destFile = path.join(destDir, file);

      if (!force) {
        try {
          await fs.access(destFile);
          console.log(`  Skipping ${file} → ${target}/ — already exists`);
          continue;
        } catch {
          // not present yet, proceed
        }
      }

      try {
        await ensureDir(destDir);
        await fs.copyFile(src, destFile);
        console.log(`  Copied ${file} → ${target}/`);
      } catch (error) {
        console.error(`  Error copying ${file} → ${target}/:`, error.message);
      }
    }
  }
}

async function main() {
  const args  = process.argv.slice(2);
  const force = args.includes('--force') || args.includes('-f');

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
Bots and Aces Card Image Organization Script

Organizes images from card-photos/ into public/card-images/ subdirectories.

Usage:
  node scripts/organizeCardImages.js [--help]

Output structure:
  public/card-images/
    weapons/      A001-055, B001-055, C001-055
    attacks/      A056-139, B056-124+204+207-220, C056-100+160-173+220-239+251
    sub-systems/  A140-175+252-255, B125-159, C125-158
    skills/       A176-251, B160-251 (excl. attack exceptions), C159+174-218+239-249+251-253
    terrain/      T1-T15
    extras/       X-series (tokens, status cards, trackers, aid cards)
`);
    return;
  }

  await organizeCardImages(force);
}

if (require.main === module) {
  main().catch(error => {
    console.error('Script failed:', error.message);
    process.exit(1);
  });
}

module.exports = { organizeCardImages, extractCardNumber, getCardType };
