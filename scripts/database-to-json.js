#!/usr/bin/env node

/**
 * Converts database.xlsx to prisma/seeds.json
 *
 * Run this whenever database.xlsx is updated to regenerate the seed file.
 * The Prisma seed script reads from seeds.json rather than the Excel file directly.
 *
 * Usage: node scripts/database-to-json.js [--xlsx path/to/file.xlsx] [--out path/to/output.json]
 */

const XLSX = require('xlsx');
const fs   = require('fs');
const path = require('path');

// ── Argument parsing ────────────────────────────────────────────────────────

const args = process.argv.slice(2);

function getArg(flag, defaultValue) {
  const i = args.indexOf(flag);
  return i !== -1 && args[i + 1] ? args[i + 1] : defaultValue;
}

const xlsxPath = getArg('--xlsx', path.join(__dirname, '..', 'database.xlsx'));
const outPath  = getArg('--out',  path.join(__dirname, '..', 'prisma', 'seeds.json'));

// ── Helpers ──────────────────────────────────────────────────────────────────

function str(value)  { return value != null && value !== '' ? String(value).trim()  : null; }
function int(value)  { const n = parseInt(value, 10); return isNaN(n) ? null : n; }
function bool(value) {
  if (value == null || value === '') return null;
  const s = String(value).trim().toLowerCase();
  return s === 'true' || s === 'yes' || s === '1';
}

function sheetToRows(workbook, sheetName) {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    console.warn(`  Warning: sheet "${sheetName}" not found`);
    return [];
  }
  return XLSX.utils.sheet_to_json(sheet, { defval: null });
}

// ── Per-sheet mapping ────────────────────────────────────────────────────────

function mapWeapon(row) {
  const cardNumber = str(row['Card Number']);
  if (!cardNumber) return null;
  return {
    cardNumber,
    cardName:         str(row['Card Name']),
    buildPoint:       int(row['Build Point']),
    attribute:        str(row['Attribute']),
    type:             str(row['Type']),
    minRange:         row['Minimum Range'] != null ? String(row['Minimum Range']) : null,
    maxRange:         row['Maximum Range'] != null ? String(row['Maximum Range']) : null,
    additionalType:   str(row['Additional Type']),
    baseWeapon:       str(row['Base Weapon']),
    class1:           str(row['Class 1']),
    class2:           str(row['Class 2']),
    class3:           str(row['Class 3']),
    additionalClass:  str(row['Additional Class']),
    modifier:         str(row['Modifier']),
    damage:           int(row['Damage']),
    durability:       int(row['Durability']),
    durabilityDamage: int(row['Durability Damage']),
    effectKeyword:    str(row['Effect/Keyword']),
  };
}

function mapAttack(row) {
  const cardNumber = str(row['Card Number']);
  if (!cardNumber) return null;
  return {
    cardNumber,
    cardName:         str(row['Card Name']),
    cost:             int(row['Cost']),
    baseWeapon:       str(row['Base Weapon']),
    attribute:        str(row['Attribute']),
    secondAttribute:  str(row['Second Attribute']),
    type1:            str(row['Type 1']),
    type2:            str(row['Type 2']),
    minRange:         row['Minimum Range'] != null ? String(row['Minimum Range']) : null,
    maxRange:         row['Maximum Range'] != null ? String(row['Maximum Range']) : null,
    primaryDamage:    int(row['Primary Damage']),
    secondaryDamage:  int(row['Secondary Damage']),
    modifier:         str(row['Modifier']),
    attackType:       str(row['Attack Type']),
    durabilityDamage: int(row['Durability Damage']),
    timing:           str(row['Timing']),
    rank:             str(row['Rank']),
    effect:           str(row['Effect']),
  };
}

function mapSubSystem(row) {
  const cardNumber = str(row['Card Number']);
  if (!cardNumber) return null;
  return {
    cardNumber,
    cardName:    str(row['Card Name'] ?? row['Name']),
    cost:        int(row['Cost']),
    type:        str(row['Type']),
    modifier:    str(row['Modifier']),
    durability:  int(row['Durability']),
    requirement: str(row['Requirement']),
    uptime:      row['Uptime'] != null ? String(row['Uptime']) : null,
    effect:      str(row['Effect']),
  };
}

function mapSkill(row) {
  const cardNumber = str(row['Card Number']);
  if (!cardNumber) return null;
  return {
    cardNumber,
    cardName: str(row['Card Name']),
    cost:     int(row['Cost']),
    rank:     str(row['Rank']),
    type:     str(row['Type']),
    timing:   str(row['Timing']),
    effect:   str(row['Effect']),
  };
}

function mapTerrain(row) {
  // Terrain sheet uses different column names (with typos from original)
  const cardNumber = str(row['Card Number'] ?? row['Number']);
  if (!cardNumber) return null;
  return {
    cardNumber,
    cardName:      str(row['Card Name'] ?? row['Name']),
    tileAllotment: int(row['Tile Allotment'] ?? row['Tile Allotmnet']),
    effect:        str(row['Effect'] ?? row['Efect']),
  };
}

function mapExtra(row) {
  const cardNumber = str(row['Card Number']);
  if (!cardNumber) return null;
  return {
    cardNumber,
    cardName:    str(row['Name'] ?? row['Card Name']),
    type:        str(row['Type']),
    deck:        str(row['Deck']),
    durability:  int(row['Durability']),
    cost:        int(row['Cost']),
    doubleSided: bool(row['Double Sided']),
    effect:      str(row['Effect']),
  };
}

// ── Main ─────────────────────────────────────────────────────────────────────

function convert() {
  if (!fs.existsSync(xlsxPath)) {
    console.error(`Excel file not found: ${xlsxPath}`);
    process.exit(1);
  }

  console.log(`Reading: ${xlsxPath}`);
  const workbook = XLSX.readFile(xlsxPath);

  const weapons    = sheetToRows(workbook, 'Weapons').map(mapWeapon).filter(Boolean);
  const attacks    = sheetToRows(workbook, 'Attacks').map(mapAttack).filter(Boolean);
  const subSystems = sheetToRows(workbook, 'Sub-Systems').map(mapSubSystem).filter(Boolean);
  const skills     = sheetToRows(workbook, 'Skills').map(mapSkill).filter(Boolean);
  const terrain    = sheetToRows(workbook, 'Terrain').map(mapTerrain).filter(Boolean);
  const extras     = sheetToRows(workbook, 'Extras').map(mapExtra).filter(Boolean);

  const output = { weapons, attacks, subSystems, skills, terrain, extras };

  // Ensure output directory exists
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');

  console.log(`\nWritten: ${outPath}`);
  console.log(`  Weapons    : ${weapons.length}`);
  console.log(`  Attacks    : ${attacks.length}`);
  console.log(`  Sub-Systems: ${subSystems.length}`);
  console.log(`  Skills     : ${skills.length}`);
  console.log(`  Terrain    : ${terrain.length}`);
  console.log(`  Extras     : ${extras.length}`);
  console.log(`  Total      : ${weapons.length + attacks.length + subSystems.length + skills.length + terrain.length + extras.length}`);
}

convert();
