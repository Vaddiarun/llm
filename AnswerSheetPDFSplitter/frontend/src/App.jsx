import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import UploadPage from './pages/UploadPage';
import ProcessingPage from './pages/ProcessingPage';
import ReviewPage from './pages/ReviewPage';
import { useState } from 'react';

function App() {
  const [sessionId, setSessionId] = useState(null);
  const [filename, setFilename] = useState(null);
  const [uploadMode, setUploadMode] = useState('pdf'); // 'pdf' | 'zip'

  return (
    <Router>
      <div className="min-h-screen bg-darkbg text-slate-200 flex flex-col">
        <Navbar />
        <main className="flex-1 p-6 md:p-12 mx-auto w-full max-w-7xl flex flex-col">
          <Routes>
            <Route
              path="/"
              element={<UploadPage setFilename={setFilename} />}
            />
            <Route
              path="/process"
              element={<ProcessingPage filename={filename} setSessionId={setSessionId} setUploadMode={setUploadMode} />}
            />
            <Route
              path="/review"
              element={<ReviewPage sessionId={sessionId} filename={filename} uploadMode={uploadMode} />}
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
