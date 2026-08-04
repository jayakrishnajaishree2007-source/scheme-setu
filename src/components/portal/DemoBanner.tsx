"use client";

export function DemoBanner() {
  return (
    <div className="nsp-demo-ribbon">
      <div className="max-w-7xl mx-auto px-3 flex flex-wrap items-center justify-center gap-2">
        <svg className="w-3.5 h-3.5 inline-block" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2 L22 22 L2 22 Z M12 9 L12 14 M12 16.5 L12 18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
        <span className="uppercase">
          Demo Scholarship Portal — Academic Prototype — Not an official Government of India website.
        </span>
      </div>
    </div>
  );
}
