export default function ProgressBar({ progress, label }) {
  return (
    <div className="w-full">
      <div className="flex justify-between text-sm font-medium mb-2">
        <span className="text-slate-300">{label}</span>
        <span className="text-primary">{progress}%</span>
      </div>
      <div className="w-full bg-darkborder rounded-full h-3 overflow-hidden">
        <div 
          className="bg-primary h-3 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
