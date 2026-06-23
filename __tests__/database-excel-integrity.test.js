/**
 * Integrity checks for database.xlsx — the source of truth for all card data.
 *
 * Catches:
 *   - Duplicate card numbers within a sheet
 *   - Duplicate card numbers across sheets (same number in Attacks AND Skills, etc.)
 *   - Card numbers that appear in the image manifest under a different sheet type
 *   - Missing required fields (Card Number, Card Name)
 */

const path = require('path');
const fs = require('fs');

const XLSX_PATH = path.join(__dirname, '../database.xlsx');
const MANIFEST_PATH = path.join(__dirname, '../scripts/card-image-manifest.json');

// Sheet name -> canonical card type label used in the manifest
const SHEET_TO_TYPE = {
  Weapons:     'weapon',
  Attacks:     'attack',
  'Sub-Systems': 'subSystem',
  Skills:      'skill',
  Terrain:     'terrain',
  Extras:      'extra',
};

let wb;
let manifest;

function loadWorkbook() {
  if (wb) return wb;
  const XLSX = require('xlsx');
  wb = XLSX.readFile(XLSX_PATH);
  return wb;
}

function getSheetRows(sheetName) {
  const book = loadWorkbook();
  const sheet = book.Sheets[sheetName];
  if (!sheet) return [];
  const XLSX = require('xlsx');
  return XLSX.utils.sheet_to_json(sheet, { defval: null });
}

function loadManifest() {
  if (manifest) return manifest;
  if (!fs.existsSync(MANIFEST_PATH)) return {};
  manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  return manifest;
}

// ─── helpers ────────────────────────────────────────────────────────────────

function allSheetRows() {
  const results = [];
  for (const [sheetName, type] of Object.entries(SHEET_TO_TYPE)) {
    const rows = getSheetRows(sheetName);
    for (const row of rows) {
      const num = row['Card Number'];
      const name = row['Card Name'];
      if (num || name) results.push({ sheetName, type, num, name, row });
    }
  }
  return results;
}

// ─── tests ──────────────────────────────────────────────────────────────────

describe('database.xlsx — file accessibility', () => {
  test('database.xlsx exists', () => {
    expect(fs.existsSync(XLSX_PATH)).toBe(true);
  });

  test('card-image-manifest.json exists', () => {
    expect(fs.existsSync(MANIFEST_PATH)).toBe(true);
  });
});

describe('database.xlsx — required fields', () => {
  test('every row has a Card Number', () => {
    const missing = allSheetRows().filter(r => !r.num);
    if (missing.length > 0) {
      const details = missing.map(r => `[${r.sheetName}] row with name "${r.name}"`).join('\n');
      throw new Error(`Rows missing Card Number:\n${details}`);
    }
    expect(missing).toHaveLength(0);
  });

  test('every non-extras row has a Card Name', () => {
    // Extras (X-cards) are reference/token cards that intentionally have no name column
    const missing = allSheetRows().filter(r => r.num && !r.name && r.sheetName !== 'Extras');
    if (missing.length > 0) {
      const details = missing.map(r => `[${r.sheetName}] ${r.num}`).join('\n');
      throw new Error(`Rows missing Card Name:\n${details}`);
    }
    expect(missing).toHaveLength(0);
  });
});

describe('database.xlsx — no duplicate card numbers within a sheet', () => {
  for (const sheetName of Object.keys(SHEET_TO_TYPE)) {
    test(`[${sheetName}] has no duplicate Card Numbers`, () => {
      const rows = getSheetRows(sheetName).filter(r => r['Card Number']);
      const seen = new Map();
      const dupes = [];
      for (const row of rows) {
        const num = row['Card Number'];
        if (seen.has(num)) dupes.push(num);
        else seen.set(num, true);
      }
      if (dupes.length > 0) {
        throw new Error(`Duplicate card numbers in ${sheetName}: ${dupes.join(', ')}`);
      }
      expect(dupes).toHaveLength(0);
    });
  }
});

describe('database.xlsx — no duplicate card numbers across sheets', () => {
  test('each card number appears in at most one sheet', () => {
    const seen = new Map(); // num -> sheetName
    const dupes = [];

    for (const [sheetName] of Object.entries(SHEET_TO_TYPE)) {
      const rows = getSheetRows(sheetName).filter(r => r['Card Number']);
      for (const row of rows) {
        const num = row['Card Number'];
        if (seen.has(num)) {
          dupes.push(`${num} appears in both "${seen.get(num)}" and "${sheetName}"`);
        } else {
          seen.set(num, sheetName);
        }
      }
    }

    if (dupes.length > 0) {
      throw new Error(`Cross-sheet duplicate card numbers:\n${dupes.join('\n')}`);
    }
    expect(dupes).toHaveLength(0);
  });
});

describe('database.xlsx — card numbers match image manifest types', () => {
  test('card numbers appear in the correct sheet relative to the image manifest', () => {
    const mf = loadManifest();
    if (Object.keys(mf).length === 0) {
      console.warn('Manifest is empty — skipping type-consistency check');
      return;
    }

    const mismatches = [];

    for (const [sheetName, sheetType] of Object.entries(SHEET_TO_TYPE)) {
      // Extras sheet has mixed types in the manifest — skip cross-check for it
      if (sheetName === 'Extras') continue;

      const rows = getSheetRows(sheetName).filter(r => r['Card Number']);
      for (const row of rows) {
        const num = row['Card Number'];
        const entry = mf[num];
        if (!entry) continue; // no image — not an error here
        if (entry.type !== sheetType) {
          mismatches.push(
            `${num} ("${row['Card Name']}"): Excel sheet=${sheetName} (${sheetType}), image folder type=${entry.type}`
          );
        }
      }
    }

    if (mismatches.length > 0) {
      throw new Error(`Card numbers in wrong Excel sheet relative to image files:\n${mismatches.join('\n')}`);
    }
    expect(mismatches).toHaveLength(0);
  });
});

describe('database.xlsx — card names match image manifest', () => {
  // Cards where Excel is the authoritative name and OCR reads something different:
  // - Ammo/magazine cards: OCR reads the parent weapon name printed on the card face
  // - Japanese/stylized names: OCR misreads characters (e.g. capital I as lowercase l)
  // - Intentional name differences verified against physical cards
  const OCR_EXCLUSIONS = new Set([
    'A005', // Beam Rifle — OCR reads "Laser Rifle"
    'A029', // Frag Grenade — OCR reads "Frog Grenade"
    'A051', // Fragmentation Round — OCR reads parent weapon "Grenade Launcher"
    'A053', // Scatter Beam Round — OCR reads parent weapon "Grenade Launcher"
    'A054', // Flash Round — OCR reads parent weapon "Grenade Launcher"
    'A055', // Smoke Round — OCR reads parent weapon "Grenade Launcher"
    'A120', // Standard Shot — OCR reads "Simple Shot"
    'B012', // Laser Bit — OCR reads full name "Psyco Laser GunDrone"
    'B019', // Heat Halberd — OCR reads "Pyro Polegarm Axe"
    'B029', // Shino Tsume — OCR reads generic weapon type "Sharpened Sword"
    'B033', // OO-Naginata — OCR reads generic weapon type "Sharpened Polearm Sword"
    'B041', // Drill Bit — OCR reads "Hardened Drill"
    'B070', // Iaijutsu — OCR reads lowercase-l "laijutsu"
    'C029', // Particle Agitation Rifle — OCR reads "Particle Agitator Rifle"
    'C043', // Beam Shield — OCR reads "Laser Disc Shield"
    'C046', // Particle Cartridge — OCR reads parent weapon "Varia Shotgun"
    'C048', // Net Cartridge — OCR reads parent weapon "Varia Shotgun"
    'C049', // Laser Magazine — OCR reads parent weapon "MAT Assault Rifle"
    'C051', // Tracer Magazine — OCR reads parent weapon "MAT Assault Rifle"
    'C053', // Viper Rod Magazine — OCR reads parent weapon "MAT Assault Rifle"
    'C131', // Full Defence Mode — intentional UK spelling
    'C177', // Diverse Tactics — OCR reads "Diversity of Tactics"
    'C191', // Round 2 — OCR reads card type label "Skill - Maneuver"
    'C199', // Rip Tide — OCR reads as one word "Riptide"
  ]);

  test('card names in Excel match the name read from the card image', () => {
    const mf = loadManifest();
    if (Object.keys(mf).length === 0) {
      console.warn('Manifest is empty — skipping name-consistency check');
      return;
    }

    // Normalize: lowercase, collapse whitespace, strip punctuation for fuzzy match
    const normalize = s => (s || '').toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();

    const mismatches = [];

    for (const [sheetName] of Object.entries(SHEET_TO_TYPE)) {
      const rows = getSheetRows(sheetName).filter(r => r['Card Number'] && r['Card Name']);
      for (const row of rows) {
        const num = row['Card Number'];
        if (OCR_EXCLUSIONS.has(num)) continue;
        const excelName = row['Card Name'];
        const entry = mf[num];
        if (!entry) continue;

        const normExcel = normalize(excelName);
        const normOcr = normalize(entry.cardName);

        if (normExcel !== normOcr) {
          mismatches.push(`${num}: Excel="${excelName}" | Image OCR="${entry.cardName}"`);
        }
      }
    }

    if (mismatches.length > 0) {
      throw new Error(`Card name mismatches between Excel and image OCR:\n${mismatches.join('\n')}`);
    }
    expect(mismatches).toHaveLength(0);
  });
});
