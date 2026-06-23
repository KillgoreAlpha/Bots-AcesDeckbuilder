import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PDFParse } from 'pdf-parse';

/**
 * Extract text from a PDF file using pdf-parse v2
 * Usage: node scripts/extractPdfText.mjs <path-to-pdf> [output-file]
 *
 * Examples:
 *   node scripts/extractPdfText.mjs Bots_and_Aces_Rulebook.pdf
 *   node scripts/extractPdfText.mjs Bots_and_Aces_Rulebook.pdf rulebook.txt
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function extractPdfText(pdfPath, outputPath = null) {
  try {
    // Read the PDF file
    const dataBuffer = fs.readFileSync(pdfPath);

    // Create parser instance
    console.log('Extracting text from PDF...');
    const parser = new PDFParse({ data: dataBuffer });

    // Extract text and info
    const textResult = await parser.getText();
    const infoResult = await parser.getInfo();

    // Clean up
    await parser.destroy();

    // Extract information
    const text = textResult.text;
    const numPages = infoResult.total;
    const info = infoResult.info || {};

    console.log(`\nPDF Information:`);
    console.log(`- File: ${path.basename(pdfPath)}`);
    console.log(`- Pages: ${numPages}`);
    console.log(`- Title: ${info.Title || 'N/A'}`);
    console.log(`- Author: ${info.Author || 'N/A'}`);
    console.log(`- Characters extracted: ${text.length}`);

    // Save or display the text
    if (outputPath) {
      fs.writeFileSync(outputPath, text, 'utf8');
      console.log(`\nText saved to: ${outputPath}`);
    } else {
      console.log('\n--- Extracted Text ---\n');
      console.log(text);
    }

    return text;
  } catch (error) {
    console.error('Error extracting PDF text:', error.message);
    process.exit(1);
  }
}

// CLI usage
const args = process.argv.slice(2);

if (args.length === 0) {
  console.error('Usage: node scripts/extractPdfText.mjs <path-to-pdf> [output-file]');
  console.error('\nExamples:');
  console.error('  node scripts/extractPdfText.mjs Bots_and_Aces_Rulebook.pdf');
  console.error('  node scripts/extractPdfText.mjs Bots_and_Aces_Rulebook.pdf rulebook.txt');
  process.exit(1);
}

const pdfPath = args[0];
const outputPath = args[1] || null;

if (!fs.existsSync(pdfPath)) {
  console.error(`Error: File not found: ${pdfPath}`);
  process.exit(1);
}

extractPdfText(pdfPath, outputPath);
