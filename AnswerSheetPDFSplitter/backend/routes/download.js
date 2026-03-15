const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const archiver = require('archiver');
const { PassThrough } = require('stream');
const zipService = require('../services/zipService');

// POST /api/download
router.post('/', async (req, res) => {
  try {
    const { filename, students, mode } = req.body;
    if (!students || students.length === 0) {
      return res.status(400).json({ error: 'Students array is required.' });
    }

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="answer_sheets_${Date.now()}.zip"`);

    // ── ZIP mode: each student already has their own PDF file ──
    if (mode === 'zip') {
      const zipStream = new PassThrough();
      const archive = archiver('zip', { zlib: { level: 9 } });
      archive.pipe(zipStream);
      zipStream.pipe(res);

      for (const student of students) {
        const studentFile = path.join(__dirname, '../uploads', student.filename);
        if (fs.existsSync(studentFile)) {
          const safeName = (student.name || 'Unknown').replace(/[^a-z0-9]/gi, '_').toLowerCase();
          archive.file(studentFile, { name: `${safeName}.pdf` });
        }
      }

      await archive.finalize();
      return;
    }

    // ── PDF mode: split single PDF by page ranges ──
    if (!filename) {
      return res.status(400).json({ error: 'Filename is required for PDF mode.' });
    }
    const sourcePdfPath = path.join(__dirname, '../uploads', filename);
    const outputDir = path.join(__dirname, '../output');
    const zipStream = await zipService.generateZip(sourcePdfPath, students, outputDir);
    zipStream.pipe(res);

  } catch (error) {
    console.error('Download Error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to generate ZIP.' });
    }
  }
});

module.exports = router;
