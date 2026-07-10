/**
 * Applies extracted-card-text.json to database.xlsx, then regenerates seeds.json.
 *
 * Only fills cells that are currently empty — never overwrites existing effect text.
 *
 * Usage: node scripts/applyExtractedText.js
 */

const XLSX = require('xlsx');
const fs   = require('fs');
const path = require('path');

const XLSX_PATH     = path.join(__dirname, '..', 'database.xlsx');
const EXTRACTED_PATH = path.join(__dirname, 'extracted-card-text.json');

const SHEET_MAP = [
  { sheetName: 'Sub-Systems', key: 'subSystems', cardCol: 'Card Number', effectCol: 'Effect' },
  { sheetName: 'Skills',      key: 'skills',     cardCol: 'Card Number', effectCol: 'Effect' },
  { sheetName: 'Weapons',     key: 'weapons',    cardCol: 'Card Number', effectCol: 'Effect/Keyword' },
  { sheetName: 'Attacks',     key: 'attacks',    cardCol: 'Card Number', effectCol: 'Effect' },
];

const extracted = JSON.parse(fs.readFileSync(EXTRACTED_PATH, 'utf8'));
const workbook  = XLSX.readFile(XLSX_PATH);

let totalUpdated = 0;

for (const { sheetName, key, cardCol, effectCol } of SHEET_MAP) {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) { console.warn(`Sheet "${sheetName}" not found — skipping`); continue; }

  const range = XLSX.utils.decode_range(sheet['!ref']);
  const cardTexts = extracted[key] || {};

  // Find header row column indices
  let cardColIdx = -1;
  let effectColIdx = -1;
  for (let c = range.s.c; c <= range.e.c; c++) {
    const cell = sheet[XLSX.utils.encode_cell({ r: range.s.r, c })];
    if (!cell) continue;
    const val = String(cell.v).trim();
    if (val === cardCol) cardColIdx = c;
    if (val === effectCol) effectColIdx = c;
  }

  if (cardColIdx === -1) { console.warn(`Column "${cardCol}" not found in ${sheetName}`); continue; }
  if (effectColIdx === -1) { console.warn(`Column "${effectCol}" not found in ${sheetName}`); continue; }

  let sheetUpdated = 0;

  for (let r = range.s.r + 1; r <= range.e.r; r++) {
    const cardCell = sheet[XLSX.utils.encode_cell({ r, c: cardColIdx })];
    if (!cardCell) continue;
    const cardNumber = String(cardCell.v).trim();

    if (!(cardNumber in cardTexts)) continue;
    const newText = cardTexts[cardNumber];
    if (!newText) continue; // null = no effect text

    const effectAddr = XLSX.utils.encode_cell({ r, c: effectColIdx });
    const existing = sheet[effectAddr];
    const existingVal = existing ? String(existing.v ?? '').trim() : '';
    if (existingVal) continue; // never overwrite existing effect text

    sheet[effectAddr] = { t: 's', v: newText };
    sheetUpdated++;
  }

  console.log(`${sheetName}: ${sheetUpdated} cells updated`);
  totalUpdated += sheetUpdated;
}

XLSX.writeFile(workbook, XLSX_PATH);
console.log(`\nTotal cells updated: ${totalUpdated}`);
console.log(`Saved: ${XLSX_PATH}`);
