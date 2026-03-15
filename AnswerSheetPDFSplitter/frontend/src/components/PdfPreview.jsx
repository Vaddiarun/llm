import { Document, Page } from 'react-pdf';
import { useState } from 'react';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

export default function PdfPreview({ fileUrl }) {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
  }

  return (
    <div className="bg-darkcard border border-darkborder rounded-xl p-4 flex flex-col items-center shadow-lg">
      <div className="flex items-center justify-between w-full mb-4 px-2">
        <h3 className="font-semibold text-white">Document Preview</h3>
        <div className="flex gap-2 items-center text-sm">
          <button 
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber(p => p - 1)}
            className="px-3 py-1 bg-darkbg border border-darkborder hover:bg-slate-800 rounded-md disabled:opacity-50 transition-colors text-slate-300"
          >
            Prev
          </button>
          <span className="text-slate-400 font-medium">
            {pageNumber} of {numPages || '?'}
          </span>
          <button 
            disabled={pageNumber >= numPages}
            onClick={() => setPageNumber(p => p + 1)}
            className="px-3 py-1 bg-darkbg border border-darkborder hover:bg-slate-800 rounded-md disabled:opacity-50 transition-colors text-slate-300"
          >
            Next
          </button>
        </div>
      </div>
      
      <div className="border border-darkborder w-full aspect-[1/1.4] bg-white overflow-hidden flex justify-center sticky top-24 rounded-lg shadow-inner relative">
        {fileUrl ? (
          <div className="absolute inset-0 overflow-auto flex justify-center custom-scrollbar">
            <Document 
              file={fileUrl} 
              onLoadSuccess={onDocumentLoadSuccess} 
              loading={<div className="text-slate-500 font-medium p-10 flex items-center justify-center h-full">Loading PDF...</div>}
            >
              <Page pageNumber={pageNumber} renderTextLayer={false} renderAnnotationLayer={false} width={380} />
            </Document>
          </div>
        ) : (
          <div className="p-10 text-slate-500 font-medium flex items-center justify-center h-full">No preview available</div>
        )}
      </div>
    </div>
  );
}
