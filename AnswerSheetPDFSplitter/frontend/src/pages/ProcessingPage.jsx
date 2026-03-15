import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ProgressBar from '../components/ProgressBar';
import { Loader2 } from 'lucide-react';
import API_BASE from '../api';

export default function ProcessingPage({ filename, setSessionId, setUploadMode }) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing processing engine...');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const hasStarted = useRef(false);

  useEffect(() => {
    if (!filename) {
      navigate('/');
      return;
    }

    // Prevent React StrictMode from triggering double API call
    if (hasStarted.current) return;
    hasStarted.current = true;

    let interval;
    // Simulate progress bar while waiting for the API
    interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return 95;
        return prev + 5;
      });
    }, 1500);

    const processFile = async () => {
      try {
        setStatusText('Extracting student names using Claude AI...');
        
        // Call the backend process endpoint
        const response = await axios.post(`${API_BASE}/api/process`, {
          filename
        });
        
        // Got the students, now save them to current session
        const students = response.data.students;
        const mode = response.data.mode || 'pdf';
        setUploadMode(mode);
        const sessionId = Date.now().toString();
        
        await axios.put(`${API_BASE}/api/students`, {
          sessionId,
          students
        });
        
        clearInterval(interval);
        setProgress(100);
        setStatusText('Processing complete!');
        setSessionId(sessionId);
        
        setTimeout(() => {
          navigate('/review');
        }, 1000);

      } catch (err) {
        clearInterval(interval);
        console.error(err);
        setError('An error occurred during processing. The file might be too large or the API key is invalid.');
      }
    };

    processFile();

    return () => clearInterval(interval);
  }, [filename, navigate, setSessionId]);

  return (
    <div className="flex-1 flex flex-col justify-center items-center py-10 w-full max-w-2xl mx-auto">
      <div className="w-full bg-darkcard border border-darkborder rounded-2xl p-8 shadow-xl text-center">
        {!error ? (
          <>
            <div className="flex justify-center mb-6">
              <div className="bg-primary/20 p-4 rounded-full animate-pulse">
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-2">Processing Answer Sheets</h2>
            <p className="text-slate-400 mb-8">{statusText}</p>
            
            <div className="text-left w-full max-w-md mx-auto">
              <ProgressBar progress={progress} label="Detecting boundaries..." />
            </div>
            
            <div className="mt-8 text-sm text-slate-500 bg-darkbg rounded-lg p-4 inline-block border border-darkborder">
              Processing 1000+ pages may take several minutes depending on LLM response times.
            </div>
          </>
        ) : (
          <div className="py-6">
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-6 rounded-xl text-center">
              <svg className="h-12 w-12 mx-auto mb-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="font-medium text-lg">{error}</p>
              <button 
                onClick={() => navigate('/')}
                className="mt-6 bg-red-500/20 hover:bg-red-500/30 text-red-300 px-6 py-2 rounded-lg transition-colors border border-red-500/30"
              >
                Go Back and Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
