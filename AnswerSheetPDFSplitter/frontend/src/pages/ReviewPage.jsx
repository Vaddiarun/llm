import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import StudentTable from '../components/StudentTable';
import PdfPreview from '../components/PdfPreview';
import { Download, AlertCircle } from 'lucide-react';
import API_BASE from '../api';

export default function ReviewPage({ sessionId, filename, uploadMode }) {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!sessionId) {
      navigate('/');
      return;
    }

    const fetchStudents = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/students?sessionId=${sessionId}`);
        setStudents(response.data.students);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudents();
  }, [sessionId, navigate]);

  const updateStudent = async (id, updatedData) => {
    const updated = students.map(s => s.id === id ? { ...s, ...updatedData } : s);
    setStudents(updated);
    // sync with backend
    try {
      await axios.put(`${API_BASE}/api/students`, { sessionId, students: updated });
    } catch(e) { console.error(e) }
  };

  const deleteStudent = async (id) => {
    const updated = students.filter(s => s.id !== id);
    setStudents(updated);
    try {
      await axios.put(`${API_BASE}/api/students`, { sessionId, students: updated });
    } catch(e) { console.error(e) }
  };

  const addSplitAbove = async (index) => {
    const current = students[index];
    const newStudent = {
      id: `std_manual_${Date.now()}`,
      name: 'Unknown Student',
      startPage: current.startPage,
      endPage: current.startPage // manual needs tuning
    };
    
    const updated = [...students];
    updated.splice(index, 0, newStudent);
    
    // Auto adjust current student
    if (current.startPage < current.endPage) {
        updated[index + 1] = {
            ...current,
            startPage: current.startPage + 1
        };
    }
    
    setStudents(updated);
    try {
      await axios.put(`${API_BASE}/api/students`, { sessionId, students: updated });
    } catch(e) { console.error(e) }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const response = await axios.post(
        `${API_BASE}/api/download`, 
        { filename, students, mode: uploadMode },
        { responseType: 'blob' }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `answer_sheets_split_${Date.now()}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
    } catch (err) {
      console.error(err);
      alert('Failed to generate ZIP download.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) return <div className="text-center p-20 text-slate-400 animate-pulse font-medium text-lg">Loading review data...</div>;

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 bg-darkcard p-6 rounded-2xl border border-darkborder shadow-lg">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Review Split Data</h1>
          <p className="text-slate-400">
            Verify the extracted names and page ranges before generating the final ZIP archive. 
          </p>
        </div>
        
        <button 
          onClick={handleDownload}
          disabled={isDownloading || students.length === 0}
          className="bg-primary hover:bg-primaryHover text-white px-8 py-3.5 rounded-xl font-medium shadow-lg shadow-primary/20 transition-all flex items-center gap-2 disabled:opacity-50 shrink-0"
        >
          {isDownloading ? (
             <span className="animate-pulse">Generating ZIP...</span>
          ) : (
            <>
              <Download className="h-5 w-5" />
              Download All as ZIP
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Table Column */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-sky-500/10 border border-sky-500/20 text-sky-200 p-5 rounded-xl text-sm flex gap-3 items-start shadow-sm">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Please double check the page ranges below. You can edit any misidentified names or adjust the range if a student took an extra page.
              Missing a student? Add a split above any existing row.
            </p>
          </div>
          
          <StudentTable 
            students={students} 
            onUpdateStudent={updateStudent} 
            onDeleteStudent={deleteStudent}
            onAddSplitAbove={addSplitAbove}
          />
        </div>
        
        {/* Preview Sidebar */}
        <div className="lg:col-span-1 hidden lg:block">
          <div className="sticky top-24">
             {/* Note: In dev mode without a static server for uploads, we use express.static setup in server.js */}
             <PdfPreview fileUrl={`${API_BASE}/uploads/${filename}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
