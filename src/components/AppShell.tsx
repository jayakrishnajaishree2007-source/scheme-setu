"use client";

import { useState } from "react";
import { AppHeader } from "./AppHeader";
import { StudentContextSidebar } from "./StudentContextSidebar";
import { MockSubmissionNotice } from "./MockSubmissionNotice";
import { X, PanelRight } from "lucide-react";
import { Button } from "./ui/button";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors selection:bg-blue-500/20">
      {/* App Header */}
      <AppHeader onToggleSidebar={() => setMobileSidebarOpen(true)} />

      {/* Main Area */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Workspace Container */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto relative">
          {/* Top Boundary Banner */}
          <div className="px-4 pt-3 pb-1 max-w-6xl w-full mx-auto flex items-center justify-between gap-3">
            <MockSubmissionNotice className="flex-1" />

            {/* Mobile Context Trigger Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden shrink-0 gap-1.5 text-[11px]"
            >
              <PanelRight className="w-3.5 h-3.5" />
              Application Status
            </Button>
          </div>

          <div className="flex-1 p-4 md:p-6 flex flex-col">{children}</div>
        </main>

        {/* Desktop Sidebar */}
        <div className="hidden lg:block shrink-0">
          <StudentContextSidebar className="h-[calc(100vh-4rem)] sticky top-16" />
        </div>

        {/* Mobile Sheet / Drawer Overlay */}
        {mobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
              onClick={() => setMobileSidebarOpen(false)}
            />

            {/* Drawer Surface */}
            <div className="relative ml-auto w-full max-w-xs bg-white dark:bg-slate-950 h-full flex flex-col shadow-2xl z-10 animate-in slide-in-from-right duration-200">
              <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  Application Context
                </h3>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
                  aria-label="Close sidebar drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <StudentContextSidebar className="flex-1 border-l-0" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
