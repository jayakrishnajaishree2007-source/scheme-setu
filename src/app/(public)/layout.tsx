import { PublicHeader } from "@/components/portal/PublicHeader";
import { PublicFooter } from "@/components/portal/PublicFooter";
import { DemoBanner } from "@/components/portal/DemoBanner";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f1f3f5] flex flex-col">
      <DemoBanner />
      <PublicHeader />
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-3 py-4">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
