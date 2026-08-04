import { Sparkles } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-900 dark:text-slate-100">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xl animate-pulse mb-4">
        <Sparkles className="w-6 h-6" />
      </div>
      <p className="text-xs font-semibold text-slate-500 animate-pulse">
        Initializing Scheme Setu AI...
      </p>
    </div>
  );
}
