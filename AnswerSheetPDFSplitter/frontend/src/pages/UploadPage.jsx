import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import UploadBox from '../components/UploadBox';
import ProgressBar from '../components/ProgressBar';
import API_BASE from '../api';

export default function UploadPage({ setFilename }) {
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleUpload = async () => {
    if (!file) return;
    
    setIsUploading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('pdf', file);
    
    try {
      // Assuming backend is running on port 5000 in dev
      const response = await axios.post(`${API_BASE}/api/upload`, formData, {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        }
      });
      
      setFilename(response.data.filename);
      navigate('/process');
      
    } catch (err) {
      console.error(err);
      setError('Failed to upload file. Check if backend is running.');
      setIsUploading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-center py-10 w-full max-w-3xl mx-auto">
      <div className="w-full text-center mb-10">
        <h1 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-4 tracking-tight">
          Split Answer Sheets Automatically
        </h1>
        <p className="text-lg text-slate-400">
          Upload a master PDF. Our AI detects student boundaries and extracts names for 1000+ page documents.
        </p>
      </div>
      
      <div className="w-full bg-darkcard border border-darkborder rounded-2xl p-6 md:p-8 shadow-xl">
        {!file ? (
          <UploadBox onFileAccepted={setFile} />
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-darkbg border border-darkborder rounded-xl">
              <div className="flex items-center truncate">
                <div className="bg-primary/20 p-2 rounded-lg mr-4">
                  <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="truncate">
                  <p className="font-medium text-slate-200 truncate">{file.name}</p>
                  <p className="text-sm text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              {!isUploading && (
                <button 
                  onClick={() => setFile(null)}
                  className="text-slate-400 hover:text-red-400 font-medium text-sm p-2 transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl text-sm">
                {error}
              </div>
            )}
            
            {isUploading ? (
              <div className="space-y-4 pt-2">
                <ProgressBar progress={uploadProgress} label="Uploading file to secure server..." />
                <p className="text-center text-sm text-slate-500 animate-pulse">Please wait...</p>
              </div>
            ) : (
              <button 
                onClick={handleUpload}
                className="w-full bg-primary hover:bg-primaryHover text-white py-3.5 rounded-xl font-medium shadow-lg shadow-primary/20 transition-all flex justify-center items-center text-lg"
              >
                Scan & Extract Students
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
