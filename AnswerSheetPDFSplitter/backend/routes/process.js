const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const AdmZip = require('adm-zip');
const pdfService = require('../services/pdfService');
const anthropicService = require('../services/anthropicService');

// POST /api/process
// Expects: { filename: '123-file.pdf' } or { filename: '123-file.zip' }
router.post('/', async (req, res) => {
  try {
    const { filename } = req.body;
    if (!filename) {
      return res.status(400).json({ error: 'Filename is required.' });
    }

    const filePath = path.join(__dirname, '../uploads', filename);

    // ── ZIP upload: extract each PDF and process individually ──
    if (filename.toLowerCase().endsWith('.zip')) {
      const zip = new AdmZip(filePath);
      const entries = zip.getEntries().filter(e =>
        !e.isDirectory && e.entryName.toLowerCase().endsWith('.pdf')
      );

      if (entries.length === 0) {
        return res.status(400).json({ error: 'ZIP contains no PDF files.' });
      }

      const students = [];
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const extractedFilename = `${Date.now()}_${i}_${path.basename(entry.entryName)}`;
        const extractedPath = path.join(__dirname, '../uploads', extractedFilename);
        const pdfBuffer = entry.getData();
        fs.writeFileSync(extractedPath, pdfBuffer);

        console.log(`[ZIP] ${i + 1}/${entries.length}: ${entry.entryName}`);

        let name = 'Unknown';
        try {
          const result = await anthropicService.extractNamesFromPdf(pdfBuffer);
          const arr = Array.isArray(result) ? result : [result];
          name = (arr[0] && arr[0].name) ? arr[0].name : 'Unknown';
          console.log(`[ZIP] → "${name}"`);
        } catch (e) {
          console.error(`[ZIP] Failed for ${entry.entryName}:`, e.message);
        }

        students.push({ id: `std_${i + 1}`, name, filename: extractedFilename, startPage: 1, endPage: null });

        // 13s gap = stays under 5 req/min limit without triggering retries
        if (i < entries.length - 1) {
          await new Promise(r => setTimeout(r, 13000));
        }
      }

      return res.json({ message: 'ZIP processed successfully.', students, mode: 'zip' });
    }

    // ── Single PDF ──
    const students = await pdfService.processPdf(filePath);
    res.json({ message: 'PDF processed successfully.', students, mode: 'pdf' });

  } catch (error) {
    console.error('Processing Error:', error);
    res.status(500).json({ error: 'Failed to process file.' });
  }
});

module.exports = router;
