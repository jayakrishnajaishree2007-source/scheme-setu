"use client";

import { useApplication } from "@/context/ApplicationContext";
import { SupportedLanguage } from "@/types";
import { Globe } from "lucide-react";

export function LanguageSelector() {
  const { studentProfile, updateStudentProfile } = useApplication();
  const currentLang = studentProfile.preferences?.preferredLanguage || "en";

  const handleLanguageChange = (lang: SupportedLanguage) => {
    updateStudentProfile({
      preferences: {
        ...studentProfile.preferences,
        preferredLanguage: lang,
      },
    });
  };

  return (
    <div className="flex items-center gap-1.5 bg-slate-100/80 dark:bg-slate-900/80 p-1 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm backdrop-blur-md">
      <Globe className="w-4 h-4 ml-1.5 text-slate-500 dark:text-slate-400" />
      <button
        type="button"
        onClick={() => handleLanguageChange("en")}
        className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
          currentLang === "en"
            ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs"
            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
        }`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => handleLanguageChange("ta")}
        className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
          currentLang === "ta"
            ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs"
            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
        }`}
      >
        தமிழ்
      </button>
    </div>
  );
}
