"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";

export default function LoginPage() {
  const router = useRouter();
  const { login } = usePortal();

  const [academicYear, setAcademicYear] = useState("2026-27");
  const [appType, setAppType] = useState<"Fresh" | "Renewal">("Fresh");
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [captcha, setCaptcha] = useState("7K9P2");
  const [captchaInput, setCaptchaInput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!studentId || !password) {
      setError("Please enter Student ID and Password.");
      return;
    }
    if (captchaInput.trim().toUpperCase() !== captcha) {
      setError("Invalid captcha. Please try again.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const ok = login(studentId, password);
      if (ok) {
        router.push("/student");
      } else {
        setError(
          "Invalid credentials. Use demo credentials: Student ID = DEMO20260001, Password = Student@123",
        );
        setLoading(false);
      }
    }, 600);
  };

  const fillDemo = () => {
    setStudentId("DEMO20260001");
    setPassword("Student@123");
    setCaptchaInput("7K9P2");
  };

  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Student Login" }]} />
      <PageHeader
        title="Student Login"
        subtitle="Login to access the demo student dashboard, applications, and documents."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <section className="md:col-span-2 nsp-card max-w-xl">
          <div className="nsp-card-header">Login to your Account (Demo)</div>
          <form onSubmit={handleLogin} className="nsp-card-body space-y-3">
            <div className="nsp-form-row cols-2">
              <div>
                <label className="nsp-label">
                  Academic Year <span className="req">*</span>
                </label>
                <select
                  className="nsp-select"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                >
                  <option>2026-27</option>
                  <option>2025-26</option>
                  <option>2024-25</option>
                </select>
              </div>
              <div>
                <label className="nsp-label">
                  Application Type <span className="req">*</span>
                </label>
                <select
                  className="nsp-select"
                  value={appType}
                  onChange={(e) => setAppType(e.target.value as "Fresh" | "Renewal")}
                >
                  <option>Fresh</option>
                  <option>Renewal</option>
                </select>
              </div>
            </div>

            <div>
              <label className="nsp-label">
                OTR / Student ID <span className="req">*</span>
              </label>
              <input
                className="nsp-input"
                placeholder="Enter Student ID (e.g. DEMO20260001)"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              />
            </div>

            <div>
              <label className="nsp-label">
                Password <span className="req">*</span>
              </label>
              <input
                className="nsp-input"
                type="password"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div>
              <label className="nsp-label">
                Captcha <span className="req">*</span>
              </label>
              <div className="flex items-center gap-2 mb-2">
                <div className="border border-slate-300 bg-slate-100 px-3 py-1.5 font-mono tracking-widest text-[16px] text-[#1e3a8a] font-bold select-none">
                  {captcha}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
                    setCaptcha(
                      Array.from({ length: 5 })
                        .map(() => chars[Math.floor(Math.random() * chars.length)])
                        .join(""),
                    );
                  }}
                  className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]"
                >
                  ↻ Refresh
                </button>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="nsp-btn nsp-btn-ghost !py-1 !px-2 !text-[11px]"
                >
                  Use Demo Credentials
                </button>
              </div>
              <input
                className="nsp-input"
                placeholder="Enter the captcha above"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
              />
            </div>

            {error && (
              <div className="nsp-notice nsp-notice-danger">
                <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <div>{error}</div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="nsp-btn nsp-btn-primary"
              >
                {loading ? (
                  <>
                    <span className="nsp-spinner" /> Logging in...
                  </>
                ) : (
                  "Login"
                )}
              </button>
              <button
                type="button"
                className="nsp-btn nsp-btn-secondary"
                onClick={() => alert("Demo: A password reset link would be sent to your registered email (Demo).")}
              >
                Forgot Password
              </button>
              <button
                type="button"
                className="nsp-btn nsp-btn-secondary"
                onClick={() => alert("Demo: Please contact your institute for Application ID recovery (Demo).")}
              >
                Forgot Application ID
              </button>
            </div>
          </form>
        </section>

        <aside className="nsp-card self-start">
          <div className="nsp-card-header">New Student?</div>
          <div className="nsp-card-body space-y-2 text-[12.5px] text-slate-700">
            <p>Register to generate a unique One Time Registration (OTR) ID.</p>
            <Link href="/student/register" className="nsp-btn nsp-btn-success w-full">
              New Student? Register
            </Link>
            <div className="border-t border-slate-200 my-2"></div>
            <div className="nsp-notice nsp-notice-info">
              <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <div>
                <b>Demo Credentials</b>
                <br />Student ID: <b>DEMO20260001</b>
                <br />Password: <b>Student@123</b>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
