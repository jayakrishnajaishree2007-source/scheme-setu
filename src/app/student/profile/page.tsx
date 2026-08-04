"use client";

import { useState } from "react";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";

export default function ProfilePage() {
  const { student, setStudent, updateProfileCompletion } = usePortal();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(student);
  const [savedMsg, setSavedMsg] = useState("");

  const save = () => {
    setStudent(draft);
    setEditing(false);
    setSavedMsg("Profile updated successfully (demo).");
    updateProfileCompletion(95);
    setTimeout(() => setSavedMsg(""), 3500);
  };

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "My Profile" },
        ]}
      />
      <PageHeader
        title="My Profile"
        subtitle="View and update your personal, academic, and bank information."
      />

      {/* Completion bar */}
      <section className="nsp-card mb-3">
        <div className="nsp-card-body flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center justify-between text-[12px] mb-1">
              <span className="font-semibold text-[#1e3a8a]">Profile Completion</span>
              <span className="font-bold text-[#1e3a8a]">{student.profileCompletion}%</span>
            </div>
            <div className="h-2 bg-slate-200 rounded-sm overflow-hidden">
              <div
                className="h-full bg-[#16a34a] transition-all"
                style={{ width: `${student.profileCompletion}%` }}
              />
            </div>
          </div>
          <div className="flex gap-2">
            {!editing ? (
              <button onClick={() => setEditing(true)} className="nsp-btn nsp-btn-primary">
                Edit Profile
              </button>
            ) : (
              <>
                <button onClick={save} className="nsp-btn nsp-btn-success">Save Changes</button>
                <button onClick={() => { setDraft(student); setEditing(false); }} className="nsp-btn nsp-btn-secondary">Cancel</button>
              </>
            )}
          </div>
        </div>
      </section>

      {savedMsg && (
        <div className="nsp-notice nsp-notice-success">
          <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <div>{savedMsg}</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <Section title="Personal Information">
          <Field label="Full Name" value={editing ? draft.fullName : student.fullName} edit={editing} onChange={(v) => setDraft({ ...draft, fullName: v })} />
          <Field label="Date of Birth" value={editing ? draft.dateOfBirth : student.dateOfBirth} edit={editing} onChange={(v) => setDraft({ ...draft, dateOfBirth: v })} type="date" />
          <Field label="Gender" value={editing ? draft.gender : student.gender} edit={editing} onChange={(v) => setDraft({ ...draft, gender: v })} />
          <Field label="Aadhaar (Last 4)" value={`XXXX-XXXX-${student.aadhaarLast4}`} edit={false} />
          <Field label="Category" value={editing ? draft.category : student.category} edit={editing} onChange={(v) => setDraft({ ...draft, category: v })} />
        </Section>

        <Section title="Contact Information">
          <Field label="Mobile" value={editing ? draft.mobile : student.mobile} edit={editing} onChange={(v) => setDraft({ ...draft, mobile: v })} />
          <Field label="Email" value={editing ? draft.email : student.email} edit={editing} onChange={(v) => setDraft({ ...draft, email: v })} />
          <Field label="Address" value={editing ? draft.address : student.address} edit={editing} onChange={(v) => setDraft({ ...draft, address: v })} />
          <Field label="District" value={editing ? draft.district : student.district} edit={editing} onChange={(v) => setDraft({ ...draft, district: v })} />
          <Field label="State" value={editing ? draft.state : student.state} edit={editing} onChange={(v) => setDraft({ ...draft, state: v })} />
          <Field label="PIN Code" value={editing ? draft.pinCode : student.pinCode} edit={editing} onChange={(v) => setDraft({ ...draft, pinCode: v })} />
        </Section>

        <Section title="Academic Information">
          <Field label="Institution" value={editing ? draft.institution : student.institution} edit={editing} onChange={(v) => setDraft({ ...draft, institution: v })} />
          <Field label="Course" value={editing ? draft.course : student.course} edit={editing} onChange={(v) => setDraft({ ...draft, course: v })} />
          <Field label="Current Year" value={editing ? draft.currentYear : student.currentYear} edit={editing} onChange={(v) => setDraft({ ...draft, currentYear: v })} />
          <Field label="Previous %" value={editing ? String(draft.previousPercentage) : String(student.previousPercentage)} edit={editing} onChange={(v) => setDraft({ ...draft, previousPercentage: parseFloat(v) || 0 })} />
        </Section>

        <Section title="Bank Details (Demo)">
          <Field label="Account Holder" value={editing ? draft.bank.holderName : student.bank.holderName} edit={editing} onChange={(v) => setDraft({ ...draft, bank: { ...draft.bank, holderName: v } })} />
          <Field label="Bank Name" value={editing ? draft.bank.bankName : student.bank.bankName} edit={editing} onChange={(v) => setDraft({ ...draft, bank: { ...draft.bank, bankName: v } })} />
          <Field label="Account Number" value={editing ? draft.bank.account : student.bank.account} edit={editing} onChange={(v) => setDraft({ ...draft, bank: { ...draft.bank, account: v } })} />
          <Field label="IFSC" value={editing ? draft.bank.ifsc : student.bank.ifsc} edit={editing} onChange={(v) => setDraft({ ...draft, bank: { ...draft.bank, ifsc: v } })} />
        </Section>

        <Section title="Identification">
          <Field label="OTR ID" value={student.otr} edit={false} mono />
          <Field label="Student ID" value={student.studentId} edit={false} mono />
          <Field label="Academic Year" value={student.academicYear} edit={false} />
        </Section>

        <Section title="Profile Documents">
          <ul className="text-[12.5px] space-y-1.5 text-slate-700">
            <li>✓ Aadhaar (Demo — last 4: {student.aadhaarLast4})</li>
            <li>✓ Income Certificate</li>
            <li>✓ Community Certificate</li>
            <li>✓ Previous Marksheet</li>
            <li>✗ Disability Certificate (if applicable)</li>
          </ul>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="nsp-card">
      <div className="nsp-card-header">{title}</div>
      <div className="nsp-card-body space-y-2.5">{children}</div>
    </section>
  );
}

function Field({
  label,
  value,
  edit,
  onChange,
  type = "text",
  mono = false,
}: {
  label: string;
  value: string;
  edit?: boolean;
  onChange?: (v: string) => void;
  type?: string;
  mono?: boolean;
}) {
  return (
    <div>
      <label className="nsp-label">{label}</label>
      {edit ? (
        <input
          className="nsp-input"
          type={type}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
        />
      ) : (
        <div className={`text-[12.5px] text-slate-800 ${mono ? "font-mono" : ""} py-1.5`}>{value}</div>
      )}
    </div>
  );
}
