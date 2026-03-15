import { useState } from 'react';
import { Edit2, Check, Trash2, SplitSquareHorizontal } from 'lucide-react';

export default function StudentTable({ students, onUpdateStudent, onDeleteStudent, onAddSplitAbove }) {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const startEdit = (student) => {
    setEditingId(student.id);
    setEditForm({ name: student.name, startPage: student.startPage, endPage: student.endPage });
  };

  const saveEdit = (id) => {
    onUpdateStudent(id, {
      ...editForm,
      startPage: parseInt(editForm.startPage, 10),
      endPage: parseInt(editForm.endPage, 10)
    });
    setEditingId(null);
  };

  return (
    <div className="bg-darkcard rounded-xl border border-darkborder overflow-hidden shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-300">
          <thead className="text-xs text-slate-400 uppercase bg-darkbg border-b border-darkborder">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Student Name</th>
              <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Pages Range</th>
              <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 && (
              <tr>
                <td colSpan="3" className="px-6 py-8 text-center text-slate-500">
                  No splits found. Add manual splits or upload a valid file.
                </td>
              </tr>
            )}
            {students.map((student, index) => (
              <tr key={student.id} className="border-b border-darkborder hover:bg-slate-800/50 transition-colors">
                
                {/* Name Column */}
                <td className="px-6 py-4 font-medium text-white max-w-[200px] truncate">
                  {editingId === student.id ? (
                    <input 
                      type="text" 
                      className="bg-darkbg border border-darkborder text-white text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5 outline-none"
                      value={editForm.name}
                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    />
                  ) : (
                    student.name
                  )}
                </td>

                {/* Range Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === student.id ? (
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        min="1"
                        className="bg-darkbg border border-darkborder w-16 text-center text-white text-sm rounded-lg p-2 outline-none focus:border-primary"
                        value={editForm.startPage}
                        onChange={(e) => setEditForm({...editForm, startPage: e.target.value})}
                      />
                      <span className="text-slate-500">-</span>
                      <input 
                        type="number" 
                        min="1"
                        className="bg-darkbg border border-darkborder w-16 text-center text-white text-sm rounded-lg p-2 outline-none focus:border-primary"
                        value={editForm.endPage}
                        onChange={(e) => setEditForm({...editForm, endPage: e.target.value})}
                      />
                    </div>
                  ) : (
                    <span className="bg-slate-800 px-3 py-1.5 rounded-full text-xs font-semibold border border-darkborder text-slate-200">
                      {student.startPage} - {student.endPage} 
                      <span className="text-slate-500 font-normal ml-2">
                        ({(student.endPage - student.startPage) + 1} pages)
                      </span>
                    </span>
                  )}
                </td>

                {/* Actions Column */}
                <td className="px-6 py-4 flex items-center justify-center gap-2">
                  {editingId === student.id ? (
                    <button 
                      onClick={() => saveEdit(student.id)}
                      className="text-emerald-400 hover:text-emerald-300 bg-emerald-400/10 hover:bg-emerald-400/20 p-2 rounded-lg transition-colors tooltip"
                      title="Save"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  ) : (
                    <button 
                      onClick={() => startEdit(student)}
                      className="text-primary hover:text-primaryHover bg-primary/10 hover:bg-primary/20 p-2 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                  )}
                  
                  <button 
                    onClick={() => onAddSplitAbove(index)}
                    className="text-sky-400 hover:text-sky-300 bg-sky-400/10 hover:bg-sky-400/20 p-2 rounded-lg transition-colors"
                    title="Add split above"
                  >
                    <SplitSquareHorizontal className="h-4 w-4" />
                  </button>
                  
                  <button 
                    onClick={() => onDeleteStudent(student.id)}
                    className="text-rose-400 hover:text-rose-300 bg-rose-400/10 hover:bg-rose-400/20 p-2 rounded-lg transition-colors"
                    title="Delete split"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
