import { FileDown } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="bg-darkcard border-b border-darkborder sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <FileDown className="h-8 w-8 text-primary" />
            <span className="font-bold text-xl tracking-tight text-white">SplitPDF</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-slate-400 hidden sm:block">AI-Powered Answer Sheet Splitter</span>
          </div>
        </div>
      </div>
    </nav>
  );
}
