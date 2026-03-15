import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud } from 'lucide-react';

export default function UploadBox({ onFileAccepted }) {
  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles?.length > 0) {
      onFileAccepted(acceptedFiles[0]);
    }
  }, [onFileAccepted]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/zip': ['.zip'], 'application/x-zip-compressed': ['.zip'] },
    maxFiles: 1
  });

  return (
    <div 
      {...getRootProps()} 
      className={`
        border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200
        flex flex-col items-center justify-center min-h-[300px]
        ${isDragActive ? 'border-primary bg-primary/10' : 'border-darkborder bg-darkcard/50 hover:bg-darkcard hover:border-slate-500'}
      `}
    >
      <input {...getInputProps()} />
      <div className="bg-darkbg p-4 rounded-full mb-4 shadow-sm border border-darkborder">
        <UploadCloud className={`h-10 w-10 ${isDragActive ? 'text-primary' : 'text-slate-400'}`} />
      </div>
      
      <p className="text-lg font-medium text-slate-200 mb-2">
        {isDragActive ? 'Drop your file here...' : 'Drag & drop a PDF or ZIP of PDFs'}
      </p>
      <p className="text-sm text-slate-500 max-w-sm mb-6 mx-auto">
        Upload a single master PDF to split, or a ZIP file containing multiple PDFs (one per student).
      </p>
      
      <button className="bg-primary hover:bg-primaryHover text-white px-6 py-2.5 rounded-lg font-medium transition-colors">
        Select a File
      </button>
    </div>
  );
}
