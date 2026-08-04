"use client";

import { useState } from "react";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
import { FAQ_CATEGORIES } from "@/lib/portal/data";

export default function StudentHelpPage() {
  const [active, setActive] = useState(FAQ_CATEGORIES[0].cat);
  const [openIdx, setOpenIdx] = useState<{ [k: string]: number | null }>({
    [FAQ_CATEGORIES[0].cat]: 0,
  });

  const current = FAQ_CATEGORIES.find((c) => c.cat === active) ?? FAQ_CATEGORIES[0];

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "Help & FAQ" },
        ]}
      />
      <PageHeader
        title="Help &amp; FAQ"
        subtitle="Answers to common questions about the demo scholarship portal."
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <aside className="nsp-card md:col-span-1 self-start">
          <div className="nsp-card-header">Categories</div>
          <ul className="divide-y divide-slate-200">
            {FAQ_CATEGORIES.map((c) => (
              <li key={c.cat}>
                <button
                  onClick={() => setActive(c.cat)}
                  className={`w-full text-left px-3 py-2.5 text-[12.5px] font-semibold transition-colors ${
                    active === c.cat
                          ? "bg-[#1e3a8a] text-white"
                          : "text-[#1e3a8a] hover:bg-slate-50"
                      }`}
                    >
                      {c.cat}
                    </button>
                  </li>
                ))}
              </ul>
            </aside>

        <section className="nsp-card md:col-span-3">
          <div className="nsp-card-header">{current.cat}</div>
          <div className="nsp-card-body">
            {current.faqs.length === 0 ? (
              <p className="text-[12.5px] text-slate-500">No questions in this category yet.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {current.faqs.map((f, i) => {
                  const isOpen = openIdx[active] === i;
                  return (
                    <div key={i}>
                      <button
                        className="w-full text-left flex items-start justify-between gap-2 py-2.5 text-[13px] font-semibold text-[#1e3a8a]"
                        onClick={() =>
                          setOpenIdx((s) => ({ ...s, [active]: isOpen ? null : i }))
                        }
                      >
                        <span>
                          <span className="text-[#1d4ed8] mr-1.5">Q{i + 1}.</span>
                          {f.q}
                        </span>
                        <span className="text-[#1d4ed8] text-lg leading-none">{isOpen ? "−" : "+"}</span>
                      </button>
                      {isOpen && (
                        <p className="text-[12.5px] text-slate-700 pb-2.5 pl-5 leading-relaxed">
                          {f.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
