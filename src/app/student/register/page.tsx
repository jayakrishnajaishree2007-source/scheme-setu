"use client";

import { useState } from "react";
import Link from "next/link";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";

const STEPS = [
  { id: 1, label: "Instructions" },
  { id: 2, label: "Basic Information" },
  { id: 3, label: "Identity Verification" },
  { id: 4, label: "Create OTR" },
];

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [agreed, setAgreed] = useState(false);

  // Step 2
  const [form, setForm] = useState({
    fullName: "",
    dob: "",
    gender: "Male",
    mobile: "",
    email: "",
    state: "Tamil Nadu",
    category: "General",
    studentType: "Regular",
  });

  // Step 3
  const [demoId, setDemoId] = useState("");
  const [captcha, setCaptcha] = useState("9H2KM");
  const [captchaInput, setCaptchaInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);

  // Step 4
  const [otr, setOtr] = useState("");

  const next = () => {
    if (step < 4) setStep(step + 1);
  };
  const prev = () => {
    if (step > 1) setStep(step - 1);
  };

  const validateStep2 = () => {
    if (!form.fullName || !form.dob || !form.mobile || !form.email) {
      alert("Please fill all required fields.");
      return false;
    }
    if (!/^[\d\s+()-]{10,15}$/.test(form.mobile)) {
      alert("Please enter a valid mobile number.");
      return false;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      alert("Please enter a valid email address.");
      return false;
    }
    return true;
  };

  const sendOtp = () => {
    if (!demoId || demoId.length < 4) {
      alert("Please enter a valid Demo Identity Number.");
      return;
    }
    if (captchaInput.trim().toUpperCase() !== captcha) {
      alert("Invalid captcha. Please try again.");
      return;
    }
    setOtpSent(true);
    setOtp("482915");
    alert("Demo OTP generated: 482915 (this is a fictional OTP, not sent to any real number).");
  };

  const verifyOtp = () => {
    if (otpInput === otp) {
      setOtpVerified(true);
    } else {
      alert("Invalid OTP. Please use the demo OTP 482915.");
    }
  };

  const generateOtr = () => {
    const random = Math.floor(1000 + Math.random() * 9000);
    setOtr(`OTR-DEMO-2026-${random.toString().padStart(6, "0")}`);
  };

  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Student Registration" }]} />
      <PageHeader
        title="Student Registration / OTR"
        subtitle="Generate a unique One Time Registration (OTR) ID. All data is fictional."
      />

      {/* Stepper */}
      <div className="nsp-stepper mb-3">
        {STEPS.map((s) => (
          <div
            key={s.id}
            className={`nsp-stepper-item ${step === s.id ? "active" : step > s.id ? "done" : ""}`}
          >
            <div className="nsp-stepper-num">{step > s.id ? "✓" : s.id}</div>
            <div className="font-semibold">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="nsp-notice nsp-notice-warn mb-3">
        <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <div>
          <b>Important —</b> This is an academic demo. Do not enter real Aadhaar numbers or any real government identifiers. Use only fictional values.
        </div>
      </div>

      {step === 1 && (
        <section className="nsp-card">
          <div className="nsp-card-header">Step 1: Instructions &amp; Declaration</div>
          <div className="nsp-card-body space-y-3 text-[13px] text-slate-700">
            <p>Welcome to the demo student registration. Please read the following instructions carefully:</p>
            <ol className="list-decimal pl-5 space-y-1.5">
              <li>You must be a citizen of India (this is a demo — not validated).</li>
              <li>You must have a valid mobile number and email address for OTP-based verification (demo).</li>
              <li>You must have a valid Aadhaar number (demo only — fictional values accepted).</li>
              <li>You must be studying in a recognised institution (demo).</li>
              <li>You must not hold any other central scholarship in the same academic year (demo).</li>
              <li>OTR (One Time Registration) is mandatory for all scholarship applications.</li>
            </ol>
            <div className="border border-slate-200 bg-slate-50 p-3 my-3">
              <h4 className="font-semibold text-[#1e3a8a] mb-1">Declaration</h4>
              <p className="text-[12.5px]">
                I hereby declare that the information provided by me in this academic demo registration
                is true to the best of my knowledge. I understand that providing false information
                may lead to cancellation of the application. I consent to the use of my data for
                academic demonstration purposes only.
              </p>
            </div>
            <label className="flex items-start gap-2 text-[12.5px] font-semibold">
              <input
                type="checkbox"
                className="mt-1"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span>I have read and understood the instructions.</span>
            </label>
            <div className="flex justify-between items-center pt-2">
              <Link href="/student/login" className="nsp-btn nsp-btn-ghost">
                ← Back to Login
              </Link>
              <button
                onClick={next}
                disabled={!agreed}
                className="nsp-btn nsp-btn-primary"
              >
                Continue →
              </button>
            </div>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="nsp-card">
          <div className="nsp-card-header">Step 2: Basic Information</div>
          <div className="nsp-card-body space-y-3">
            <div className="nsp-form-row cols-2">
              <div>
                <label className="nsp-label">Full Name <span className="req">*</span></label>
                <input
                  className="nsp-input"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </div>
              <div>
                <label className="nsp-label">Date of Birth <span className="req">*</span></label>
                <input
                  className="nsp-input"
                  type="date"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                />
              </div>
            </div>
            <div className="nsp-form-row cols-3">
              <div>
                <label className="nsp-label">Gender <span className="req">*</span></label>
                <select
                  className="nsp-select"
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Transgender</option>
                </select>
              </div>
              <div>
                <label className="nsp-label">Mobile Number <span className="req">*</span></label>
                <input
                  className="nsp-input"
                  placeholder="+91 9XXXXXXXXX"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                />
              </div>
              <div>
                <label className="nsp-label">Email Address <span className="req">*</span></label>
                <input
                  className="nsp-input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>
            <div className="nsp-form-row cols-3">
              <div>
                <label className="nsp-label">State of Domicile <span className="req">*</span></label>
                <select
                  className="nsp-select"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                >
                  <option>Tamil Nadu</option>
                  <option>Karnataka</option>
                  <option>Kerala</option>
                  <option>Maharashtra</option>
                  <option>Delhi</option>
                </select>
              </div>
              <div>
                <label className="nsp-label">Category <span className="req">*</span></label>
                <select
                  className="nsp-select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option>General</option>
                  <option>OBC</option>
                  <option>SC</option>
                  <option>ST</option>
                  <option>EWS</option>
                  <option>Minority</option>
                </select>
              </div>
              <div>
                <label className="nsp-label">Student Type <span className="req">*</span></label>
                <select
                  className="nsp-select"
                  value={form.studentType}
                  onChange={(e) => setForm({ ...form, studentType: e.target.value })}
                >
                  <option>Regular</option>
                  <option>Private</option>
                  <option>Distance</option>
                </select>
              </div>
            </div>
            <div className="flex justify-between items-center pt-2">
              <button onClick={prev} className="nsp-btn nsp-btn-secondary">
                ← Previous
              </button>
              <button onClick={() => validateStep2() && next()} className="nsp-btn nsp-btn-primary">
                Continue →
              </button>
            </div>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="nsp-card">
          <div className="nsp-card-header">Step 3: Identity Verification (Demo)</div>
          <div className="nsp-card-body space-y-3">
            <div className="nsp-notice nsp-notice-warn">
              <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <div>
                <b>Demo Notice —</b> This portal does <u>not</u> collect or validate real Aadhaar numbers.
                Use any fictional 12-digit number below. No real data is sent anywhere.
              </div>
            </div>
            <div>
              <label className="nsp-label">Demo Identity Number <span className="req">*</span></label>
              <input
                className="nsp-input"
                placeholder="XXXX-XXXX-1234 (fictional)"
                value={demoId}
                onChange={(e) => setDemoId(e.target.value)}
                maxLength={14}
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Format: XXXX XXXX XXXX (12 fictional digits).
              </p>
            </div>
            <div>
              <label className="nsp-label">Captcha <span className="req">*</span></label>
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
              </div>
              <input
                className="nsp-input"
                placeholder="Enter captcha"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
              />
            </div>
            <div>
              <button
                type="button"
                onClick={sendOtp}
                className="nsp-btn nsp-btn-secondary"
                disabled={otpSent}
              >
                Generate Demo OTP
              </button>
            </div>
            {otpSent && (
              <div className="border border-slate-200 bg-slate-50 p-3">
                <div className="text-[12.5px] mb-2">
                  Demo OTP sent to <b>{form.mobile || "your registered mobile"}</b>.
                  <br />For this demo, the OTP is <b className="font-mono">482915</b>.
                </div>
                <div className="nsp-form-row cols-2">
                  <div>
                    <label className="nsp-label">Enter OTP <span className="req">*</span></label>
                    <input
                      className="nsp-input"
                      placeholder="6-digit OTP"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      maxLength={6}
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={verifyOtp}
                      className="nsp-btn nsp-btn-success w-full"
                    >
                      Verify OTP
                    </button>
                  </div>
                </div>
                {otpVerified && (
                  <div className="nsp-notice nsp-notice-success mt-2">
                    <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <div>OTP Verified Successfully (Demo).</div>
                  </div>
                )}
              </div>
            )}
            <div className="flex justify-between items-center pt-2">
              <button onClick={prev} className="nsp-btn nsp-btn-secondary">
                ← Previous
              </button>
              <button
                onClick={next}
                disabled={!otpVerified}
                className="nsp-btn nsp-btn-primary"
              >
                Continue →
              </button>
            </div>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="nsp-card">
          <div className="nsp-card-header">Step 4: Create OTR</div>
          <div className="nsp-card-body space-y-3">
            <p className="text-[13px] text-slate-700">
              Click <b>Generate OTR</b> to create your unique One Time Registration ID. After this
              step, you can log in to apply for scholarships.
            </p>
            {!otr ? (
              <button onClick={generateOtr} className="nsp-btn nsp-btn-primary">
                Generate OTR
              </button>
            ) : (
              <div className="nsp-notice nsp-notice-success">
                <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <div className="text-[13.5px]">
                  <b>Registration Successful!</b>
                  <br />
                  Your OTR ID is:{" "}
                  <span className="font-mono font-bold text-[15px]">{otr}</span>
                  <br />
                  A confirmation has been recorded for this demo session.
                </div>
              </div>
            )}
            {otr && (
              <table className="nsp-table mt-3">
                <tbody>
                  <tr>
                    <th className="w-44 bg-slate-50">Full Name</th>
                    <td>{form.fullName || "—"}</td>
                  </tr>
                  <tr>
                    <th className="bg-slate-50">Date of Birth</th>
                    <td>{form.dob || "—"}</td>
                  </tr>
                  <tr>
                    <th className="bg-slate-50">Gender</th>
                    <td>{form.gender}</td>
                  </tr>
                  <tr>
                    <th className="bg-slate-50">Mobile</th>
                    <td className="font-mono">{form.mobile || "—"}</td>
                  </tr>
                  <tr>
                    <th className="bg-slate-50">Email</th>
                    <td>{form.email || "—"}</td>
                  </tr>
                  <tr>
                    <th className="bg-slate-50">State</th>
                    <td>{form.state}</td>
                  </tr>
                  <tr>
                    <th className="bg-slate-50">Category</th>
                    <td>{form.category}</td>
                  </tr>
                  <tr>
                    <th className="bg-slate-50">OTR ID</th>
                    <td className="font-mono font-bold text-[#1e3a8a]">{otr}</td>
                  </tr>
                </tbody>
              </table>
            )}
            <div className="flex justify-between items-center pt-3">
              <button onClick={prev} className="nsp-btn nsp-btn-secondary">
                ← Previous
              </button>
              <Link href="/student/login" className="nsp-btn nsp-btn-primary">
                Proceed to Login →
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
