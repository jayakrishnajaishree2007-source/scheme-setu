"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePortal } from "@/context/PortalContext";

export default function LogoutPage() {
  const router = useRouter();
  const { logout } = usePortal();

  useEffect(() => {
    logout();
    const t = setTimeout(() => router.push("/student/login"), 800);
    return () => clearTimeout(t);
  }, [logout, router]);

  return (
    <div className="text-center py-10 text-[12.5px] text-slate-600">
      <span className="nsp-spinner inline-block align-middle mr-2" /> Logging out...
    </div>
  );
}
