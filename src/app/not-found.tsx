import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-slate-900 dark:text-slate-100">
      <div className="p-4 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 mb-4">
        <Compass className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-bold mb-2">404 — Page Not Found</h2>
      <p className="text-xs text-slate-500 max-w-sm mb-6">
        The requested page does not exist in the Scheme Setu AI application navigation.
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-all shadow-md"
      >
        Back to Home
      </Link>
    </div>
  );
}
