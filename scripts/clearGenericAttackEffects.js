#!/usr/bin/env node
/**
 * Clears the Effect column for generic attack cards A101-A130 in database.xlsx.
 * These cards had their effect cells incorrectly populated with text from B056-B085.
 */

const XLSX = require('xlsx');
const path = require('path');

const xlsxPath = path.join(__dirname, '..', 'database.xlsx');

const workbook = XLSX.readFile(xlsxPath);
const sheet = workbook.Sheets['Attacks'];

if (!sheet) {
  console.error('Attacks sheet not found');
  process.exit(1);
}

const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
const headers = rows[0];
const cardNumberCol = headers.indexOf('Card Number');
const effectCol = headers.indexOf('Effect');

if (cardNumberCol === -1 || effectCol === -1) {
  console.error(`Could not find columns: Card Number=${cardNumberCol}, Effect=${effectCol}`);
  process.exit(1);
}

let cleared = 0;
for (let r = 1; r < rows.length; r++) {
  const cardNumber = rows[r][cardNumberCol];
  if (!cardNumber || !String(cardNumber).startsWith('A')) continue;
  const num = parseInt(String(cardNumber).slice(1));
  if (num < 101 || num > 130) continue;

  // Convert row index to cell address (rows array is 0-based, sheet rows are 1-based)
  const cellAddr = XLSX.utils.encode_cell({ r, c: effectCol });
  if (sheet[cellAddr] && sheet[cellAddr].v) {
    console.log(`Clearing ${cardNumber}: "${String(sheet[cellAddr].v).substring(0, 60)}..."`);
    delete sheet[cellAddr];
    cleared++;
  } else {
    console.log(`${cardNumber}: already empty`);
  }
}

if (cleared > 0) {
  XLSX.writeFile(workbook, xlsxPath);
  console.log(`\nCleared effect text from ${cleared} generic attack cards (A101-A130).`);
} else {
  console.log('\nNo cells needed clearing.');
}
