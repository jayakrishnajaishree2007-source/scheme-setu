"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { StudentSidebar } from "@/components/portal/StudentSidebar";
import { StudentHeader } from "@/components/portal/StudentHeader";
import { DemoBanner } from "@/components/portal/DemoBanner";
import { usePortal } from "@/context/PortalContext";

const PUBLIC_STUDENT_PATHS = ["/student/login", "/student/register"];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, hydrated } = usePortal();

  const isPublic = PUBLIC_STUDENT_PATHS.includes(pathname);

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated && !isPublic) {
      router.replace("/student/login");
    }
  }, [hydrated, isAuthenticated, isPublic, router]);

  // While we are rehydrating from localStorage, show a minimal placeholder
  // to avoid flashing the protected layout to unauthenticated users.
  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f1f3f5]">
        <div className="flex items-center gap-2 text-[12.5px] text-slate-600">
          <span className="nsp-spinner" /> Loading student portal...
        </div>
      </div>
    );
  }

  // Public student pages (login, register) — no sidebar
  if (isPublic) {
    return (
      <div className="min-h-screen bg-[#f1f3f5] flex flex-col">
        <DemoBanner />
        <StudentHeader onToggleSidebar={() => {}} />
        <main className="flex-1 max-w-6xl w-full mx-auto px-3 py-4">
          {children}
        </main>
        <footer className="bg-[#0b1c4d] text-white text-[11px] py-2 text-center mt-4">
          © 2026 National Scholarship Demo Portal — Academic Prototype
        </footer>
      </div>
    );
  }

  // Protected student pages
  return (
    <div className="min-h-screen bg-[#f1f3f5] flex flex-col">
      <DemoBanner />
      <StudentHeader onToggleSidebar={() => setMobileOpen(true)} />
      <div className="flex-1 max-w-7xl w-full mx-auto px-3 py-3 flex gap-3">
        <div className="hidden lg:block w-64 shrink-0">
          <StudentSidebar />
        </div>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
      <footer className="bg-[#0b1c4d] text-white text-[11px] py-2 text-center mt-2">
        © 2026 National Scholarship Demo Portal — Academic Prototype
      </footer>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative ml-0 w-72 max-w-[80%] bg-white h-full shadow-xl z-10 animate-in slide-in-from-left duration-200">
            <StudentSidebar mobile onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
