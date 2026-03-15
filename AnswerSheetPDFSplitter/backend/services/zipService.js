const { PDFDocument } = require('pdf-lib');
const fs = require('fs');
const archiver = require('archiver');
const { PassThrough } = require('stream');

async function generateZip(sourcePdfPath, students, outputDir) {
  const sourcePdfBytes = fs.readFileSync(sourcePdfPath);
  const sourceDoc = await PDFDocument.load(sourcePdfBytes);
  
  const zipStream = new PassThrough();
  const archive = archiver('zip', {
    zlib: { level: 9 }
  });
  
  archive.pipe(zipStream);

  for (const student of students) {
    const { name, startPage, endPage } = student;
    const newDoc = await PDFDocument.create();
    
    // Pages in pdf-lib are 0-indexed
    const pageIndices = [];
    for (let i = startPage - 1; i < endPage; i++) {
        pageIndices.push(i);
    }
    
    const copiedPages = await newDoc.copyPages(sourceDoc, pageIndices);
    copiedPages.forEach((page) => newDoc.addPage(page));
    
    const pdfBytes = await newDoc.save();
    const safeName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    
    archive.append(Buffer.from(pdfBytes), { name: `${safeName}.pdf` });
  }

  await archive.finalize();
  return zipStream;
}

module.exports = {
  generateZip
};
