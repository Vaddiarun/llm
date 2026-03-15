const fs = require('fs');
const pdfParse = require('pdf-parse');
const anthropicService = require('./anthropicService');

async function processPdf(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  const pageCount = data.numpages;

  console.log(`[PDF] pages=${pageCount} — using Claude vision API (1 call)`);

  try {
    const result = await anthropicService.extractNamesFromPdf(dataBuffer);
    const arr = Array.isArray(result) ? result : [result];
    return arr.map((s, i) => ({
      id: `std_${i + 1}`,
      name: s.name || 'Unknown',
      startPage: s.startPage || 1,
      endPage: s.endPage || pageCount
    }));
  } catch (err) {
    console.error('Vision API failed:', err.message);
    return [{ id: 'std_1', name: 'Unknown', startPage: 1, endPage: pageCount }];
  }
}

module.exports = { processPdf };
