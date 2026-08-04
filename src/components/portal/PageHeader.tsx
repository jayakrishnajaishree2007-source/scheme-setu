export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="border-b-2 border-[#1e3a8a] bg-white px-4 py-3 mb-3">
      <h1 className="text-[18px] font-bold text-[#1e3a8a] tracking-tight">{title}</h1>
      {subtitle && <p className="text-[12px] text-slate-600 mt-0.5">{subtitle}</p>}
    </div>
  );
}
