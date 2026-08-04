"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
import { findScheme, SCHEMES } from "@/lib/portal/data";

const STEPS = [
  { id: 1, label: "Personal Details" },
  { id: 2, label: "Academic Details" },
  { id: 3, label: "Scheme Details" },
  { id: 4, label: "Bank Details" },
  { id: 5, label: "Documents" },
  { id: 6, label: "Preview" },
  { id: 7, label: "Final Submit" },
];

export default function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ scheme?: string }>;
}) {
  const sp = use(searchParams);
  const router = useRouter();
  const { student, addApplication, addDocument, saveApplicationDraft, savedApplicationDraft, clearApplicationDraft } = usePortal();

  const schemeId = sp.scheme || savedApplicationDraft?.schemeId || SCHEMES[5].id;
  const scheme = findScheme(schemeId)!;

  const [step, setStep] = useState(savedApplicationDraft?.step || 1);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  // Step 1: Personal
  const [personal, setPersonal] = useState(
    savedApplicationDraft?.personal || {
      fullName: student.fullName,
      dob: student.dateOfBirth,
      gender: student.gender,
      category: student.category,
      mobile: student.mobile,
      email: student.email,
      domicile: student.domicile,
      address: student.address,
      district: student.district,
      state: student.state,
      pinCode: student.pinCode,
    }
  );

  // Step 2: Academic
  const [academic, setAcademic] = useState(
    savedApplicationDraft?.academic || {
      institution: student.institution,
      institutionCode: student.institutionCode,
      institutionState: student.institutionState,
      institutionDistrict: student.institutionDistrict,
      course: student.course,
      branch: student.branch,
      currentYear: student.currentYear,
      admissionYear: student.admissionYear,
      modeOfStudy: student.modeOfStudy,
      previousQualification: student.previousQualification,
      previousPercentage: String(student.previousPercentage),
      rollNumber: student.rollNumber,
      registrationNumber: student.registrationNumber,
      hostelStatus: student.hostelStatus,
    }
  );

  // Step 3: Scheme (auto)
  const [schemeData] = useState({ schemeId });

  // Step 4: Bank
  const [bank, setBank] = useState(
    savedApplicationDraft?.bank || {
      holderName: student.bank.holderName,
      bankName: student.bank.bankName,
      account: student.bank.account,
      ifsc: student.bank.ifsc,
      type: student.bank.type,
    }
  );

  // Step 5: Documents (simulated)
  const docList = useMemo(
    () => [
      { id: "photograph", name: "Student Photograph" },
      { id: "bonafide", name: "Bonafide Certificate" },
      { id: "income", name: "Income Certificate" },
      { id: "community", name: "Community Certificate" },
      { id: "marksheet", name: "Previous Marksheet" },
      { id: "id", name: "Current Institution ID" },
      { id: "passbook", name: "Bank Passbook Copy (Demo)" },
      { id: "domicile", name: "Domicile Certificate" },
    ],
    []
  );
  const [documents, setDocuments] = useState(
    savedApplicationDraft?.documents ||
      docList.map((d) => ({
        ...d,
        status: "Pending",
        fileName: "",
      }))
  );

  // Step 6: declaration
  const [declaration, setDeclaration] = useState(savedApplicationDraft?.declaration || false);

  // Step 7: confirmation
  const [submitted, setSubmitted] = useState<null | { appId: string; date: string }>(null);

  // Persist draft on changes
  useEffect(() => {
    if (submitted) return;
    saveApplicationDraft({
      schemeId,
      step,
      personal,
      academic,
      scheme: schemeData,
      bank,
      documents: documents.map((d) => ({ id: d.id, name: d.name, status: d.status, fileName: d.fileName })),
      declaration,
      lastSaved: new Date().toISOString(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, personal, academic, bank, documents, declaration, schemeId]);

  const saveDraft = () => {
    saveApplicationDraft({
      schemeId,
      step,
      personal,
      academic,
      scheme: schemeData,
      bank,
      documents: documents.map((d) => ({ id: d.id, name: d.name, status: d.status, fileName: d.fileName })),
      declaration,
      lastSaved: new Date().toISOString(),
    });
    setDraftSavedAt(new Date().toLocaleString());
    setTimeout(() => setDraftSavedAt(null), 3500);
  };

  const next = () => {
    if (step === 1) {
      if (!personal.fullName || !personal.dob || !personal.mobile) {
        alert("Please fill all required personal details."); return;
      }
    } else if (step === 2) {
      if (!academic.institution || !academic.course) {
        alert("Please fill all required academic details."); return;
      }
    } else if (step === 4) {
      if (!bank.holderName || !bank.account || !bank.ifsc) {
        alert("Please fill all required bank details."); return;
      }
    } else if (step === 5) {
      const allUploaded = documents.every((d) => d.fileName);
      if (!allUploaded) {
        if (!confirm("Some documents are pending. Continue anyway?")) return;
      }
    } else if (step === 6) {
      if (!declaration) {
        alert("Please confirm the declaration to proceed.");
        return;
      }
    }
    setStep((s) => Math.min(7, s + 1));
  };

  const prev = () => setStep((s) => Math.max(1, s - 1));

  const submit = () => {
    if (!declaration) {
      alert("Please confirm the declaration to submit.");
      return;
    }
    // Generate a fake app ID
    const random = Math.floor(100000 + Math.random() * 900000);
    const appId = `NSP-DEMO-2026-${random}`;
    const today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    addApplication({
      id: appId,
      schemeId: scheme.id,
      schemeName: scheme.name,
      academicYear: student.academicYear,
      type: "Fresh",
      submittedOn: today,
      status: "Submitted",
      institute: academic.institution,
      amount: scheme.benefitAmount,
    });
    setSubmitted({ appId, date: today });
    setStep(7);
    clearApplicationDraft();
  };

  const handleFile = (id: string, fileName: string) => {
    setDocuments((ds) =>
      ds.map((d) => (d.id === id ? { ...d, fileName, status: "Uploaded" } : d))
    );
    addDocument({
      id: `doc-app-${id}-${Date.now()}`,
      name: docList.find((x) => x.id === id)?.name || id,
      type: id.toUpperCase(),
      fileName,
      uploadedOn: new Date().toLocaleDateString("en-GB"),
      status: "Verified",
    });
  };

  // Final submit success
  if (submitted && step === 7) {
    return (
      <div>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Student", href: "/student" }, { label: "Application Submitted" }]} />
        <PageHeader title="Application Submitted Successfully" />
        <section className="nsp-card max-w-2xl mx-auto">
          <div className="nsp-card-body text-center py-8">
            <div className="w-16 h-16 mx-auto bg-[#16a34a] text-white flex items-center justify-center rounded-full mb-3">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="text-[20px] font-bold text-[#1e3a8a]">Application Submitted Successfully</h2>
            <p className="text-[12.5px] text-slate-600 mt-1.5">Your scholarship application has been recorded (demo only).</p>

            <div className="border border-slate-200 bg-slate-50 mt-5 text-left">
              <DetailRow k="Application ID" v={<span className="font-mono font-bold text-[#1e3a8a]">{submitted.appId}</span>} />
              <DetailRow k="Scheme" v={scheme.name} />
              <DetailRow k="Academic Year" v={student.academicYear} />
              <DetailRow k="Submission Date" v={submitted.date} />
              <DetailRow k="Status" v={<span className="nsp-status nsp-status-progress">Submitted</span>} />
            </div>

            <div className="flex flex-wrap justify-center gap-2 mt-5">
              <button onClick={() => window.print()} className="nsp-btn nsp-btn-secondary">Print Application</button>
              <button onClick={() => alert("Demo: PDF download would start here.")} className="nsp-btn nsp-btn-secondary">Download Demo Application</button>
              <Link href={`/student/applications/${submitted.appId}`} className="nsp-btn nsp-btn-primary">Track Application</Link>
              <Link href="/student" className="nsp-btn nsp-btn-ghost">Return to Dashboard</Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "Apply for Scholarship" },
        ]}
      />
      <PageHeader
        title="Apply for Scholarship"
        subtitle={`Application for ${scheme.name} (${scheme.schemeCode}) — AY ${student.academicYear}`}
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

      <div className="flex items-center justify-between mb-2 text-[12px]">
        <div className="text-slate-600">
          Step <b className="text-[#1e3a8a]">{step}</b> of 7
        </div>
        <div className="text-slate-500 flex items-center gap-3">
          {draftSavedAt ? (
            <span className="text-[#16a34a]">✓ Draft saved at {draftSavedAt}</span>
          ) : (
            <span>Auto-save enabled</span>
          )}
          <button onClick={saveDraft} className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]">
            Save Draft
          </button>
        </div>
      </div>

      <section className="nsp-card">
        <div className="nsp-card-header">
          <span>Step {step}: {STEPS[step - 1].label}</span>
        </div>
        <div className="nsp-card-body">
          {step === 1 && (
            <fieldset className="nsp-fieldset">
              <legend>Personal Details</legend>
              <div className="nsp-form-row cols-2">
                <div>
                  <label className="nsp-label">Full Name <span className="req">*</span></label>
                  <input className="nsp-input" value={personal.fullName} onChange={(e) => setPersonal({ ...personal, fullName: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Date of Birth <span className="req">*</span></label>
                  <input className="nsp-input" type="date" value={personal.dob} onChange={(e) => setPersonal({ ...personal, dob: e.target.value })} />
                </div>
              </div>
              <div className="nsp-form-row cols-3">
                <div>
                  <label className="nsp-label">Gender <span className="req">*</span></label>
                  <select className="nsp-select" value={personal.gender} onChange={(e) => setPersonal({ ...personal, gender: e.target.value })}>
                    <option>Male</option><option>Female</option><option>Transgender</option>
                  </select>
                </div>
                <div>
                  <label className="nsp-label">Category <span className="req">*</span></label>
                  <select className="nsp-select" value={personal.category} onChange={(e) => setPersonal({ ...personal, category: e.target.value })}>
                    <option>General</option><option>OBC</option><option>SC</option><option>ST</option><option>EWS</option>
                  </select>
                </div>
                <div>
                  <label className="nsp-label">Mobile <span className="req">*</span></label>
                  <input className="nsp-input" value={personal.mobile} onChange={(e) => setPersonal({ ...personal, mobile: e.target.value })} />
                </div>
              </div>
              <div className="nsp-form-row cols-2">
                <div>
                  <label className="nsp-label">Email <span className="req">*</span></label>
                  <input className="nsp-input" value={personal.email} onChange={(e) => setPersonal({ ...personal, email: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Domicile State <span className="req">*</span></label>
                  <input className="nsp-input" value={personal.domicile} onChange={(e) => setPersonal({ ...personal, domicile: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="nsp-label">Address</label>
                <input className="nsp-input" value={personal.address} onChange={(e) => setPersonal({ ...personal, address: e.target.value })} />
              </div>
              <div className="nsp-form-row cols-3 mt-2">
                <div>
                  <label className="nsp-label">District</label>
                  <input className="nsp-input" value={personal.district} onChange={(e) => setPersonal({ ...personal, district: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">State</label>
                  <input className="nsp-input" value={personal.state} onChange={(e) => setPersonal({ ...personal, state: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">PIN Code</label>
                  <input className="nsp-input" value={personal.pinCode} onChange={(e) => setPersonal({ ...personal, pinCode: e.target.value })} />
                </div>
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <fieldset className="nsp-fieldset">
              <legend>Academic Details</legend>
              <div className="nsp-form-row cols-2">
                <div>
                  <label className="nsp-label">Institution Name <span className="req">*</span></label>
                  <input className="nsp-input" value={academic.institution} onChange={(e) => setAcademic({ ...academic, institution: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Institution Code</label>
                  <input className="nsp-input" value={academic.institutionCode} onChange={(e) => setAcademic({ ...academic, institutionCode: e.target.value })} />
                </div>
              </div>
              <div className="nsp-form-row cols-2">
                <div>
                  <label className="nsp-label">Institution State</label>
                  <input className="nsp-input" value={academic.institutionState} onChange={(e) => setAcademic({ ...academic, institutionState: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Institution District</label>
                  <input className="nsp-input" value={academic.institutionDistrict} onChange={(e) => setAcademic({ ...academic, institutionDistrict: e.target.value })} />
                </div>
              </div>
              <div className="nsp-form-row cols-2">
                <div>
                  <label className="nsp-label">Course <span className="req">*</span></label>
                  <input className="nsp-input" value={academic.course} onChange={(e) => setAcademic({ ...academic, course: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Branch / Specialization</label>
                  <input className="nsp-input" value={academic.branch} onChange={(e) => setAcademic({ ...academic, branch: e.target.value })} />
                </div>
              </div>
              <div className="nsp-form-row cols-3">
                <div>
                  <label className="nsp-label">Current Year</label>
                  <select className="nsp-select" value={academic.currentYear} onChange={(e) => setAcademic({ ...academic, currentYear: e.target.value })}>
                    <option>First Year</option>
                    <option>Second Year</option>
                    <option>Third Year</option>
                    <option>Final Year</option>
                  </select>
                </div>
                <div>
                  <label className="nsp-label">Admission Year</label>
                  <input className="nsp-input" value={academic.admissionYear} onChange={(e) => setAcademic({ ...academic, admissionYear: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Mode of Study</label>
                  <select className="nsp-select" value={academic.modeOfStudy} onChange={(e) => setAcademic({ ...academic, modeOfStudy: e.target.value })}>
                    <option>Regular</option>
                    <option>Private</option>
                    <option>Distance</option>
                  </select>
                </div>
              </div>
              <div className="nsp-form-row cols-3">
                <div>
                  <label className="nsp-label">Previous Qualification</label>
                  <input className="nsp-input" value={academic.previousQualification} onChange={(e) => setAcademic({ ...academic, previousQualification: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Previous Percentage</label>
                  <input className="nsp-input" value={academic.previousPercentage} onChange={(e) => setAcademic({ ...academic, previousPercentage: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Hostel Status</label>
                  <select className="nsp-select" value={academic.hostelStatus} onChange={(e) => setAcademic({ ...academic, hostelStatus: e.target.value })}>
                    <option>Day Scholar</option>
                    <option>Hosteller</option>
                  </select>
                </div>
              </div>
              <div className="nsp-form-row cols-2">
                <div>
                  <label className="nsp-label">Roll Number</label>
                  <input className="nsp-input" value={academic.rollNumber} onChange={(e) => setAcademic({ ...academic, rollNumber: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Registration Number</label>
                  <input className="nsp-input" value={academic.registrationNumber} onChange={(e) => setAcademic({ ...academic, registrationNumber: e.target.value })} />
                </div>
              </div>
            </fieldset>
          )}

          {step === 3 && (
            <fieldset className="nsp-fieldset">
              <legend>Selected Scheme</legend>
              <div className="border border-slate-200 bg-slate-50 p-3 mb-3">
                <div className="text-[10.5px] font-mono text-slate-500 mb-1">{scheme.schemeCode}</div>
                <div className="font-semibold text-[#1e3a8a] text-[14px]">{scheme.name}</div>
                <div className="text-[12px] text-slate-600 mt-0.5">{scheme.ministry}</div>
              </div>
              <div className="nsp-form-row cols-3">
                <Detail k="Scheme Code" v={scheme.schemeCode} mono />
                <Detail k="Scheme Type" v={scheme.type} />
                <Detail k="Application Type" v="Fresh" />
                <Detail k="Academic Year" v="2026-27" />
                <Detail k="Opening Date" v={scheme.openingDate} />
                <Detail k="Closing Date" v={scheme.closingDate} />
                <Detail k="Benefit" v={scheme.benefit} />
                <Detail k="Min Marks Required" v={`${scheme.minPercentage}%`} />
                <Detail k="Max Income Limit" v={`₹${scheme.incomeLimit.toLocaleString("en-IN")}`} />
              </div>
              <div className="nsp-notice nsp-notice-success mt-3">
                <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <div>
                  <b>Eligibility Confirmed (Demo):</b> Your profile matches the basic eligibility
                  criteria for this scheme. Continue to the next step.
                </div>
              </div>
              <div className="mt-2">
                <div className="nsp-sub-h">Eligible Courses</div>
                <ul className="list-disc pl-5 text-[12.5px] text-slate-700">
                  {scheme.eligibleCourses.map((c) => (<li key={c}>{c}</li>))}
                </ul>
              </div>
            </fieldset>
          )}

          {step === 4 && (
            <fieldset className="nsp-fieldset">
              <legend>Bank Details (Demo Only)</legend>
              <div className="nsp-notice nsp-notice-warn mb-3">
                <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <div>
                  <b>DEMO BANK INFORMATION — DO NOT ENTER REAL BANK DETAILS.</b>
                  <br />All bank data is fictional and used only for academic demonstration.
                </div>
              </div>
              <div className="nsp-form-row cols-2">
                <div>
                  <label className="nsp-label">Account Holder Name <span className="req">*</span></label>
                  <input className="nsp-input" value={bank.holderName} onChange={(e) => setBank({ ...bank, holderName: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Bank Name <span className="req">*</span></label>
                  <input className="nsp-input" value={bank.bankName} onChange={(e) => setBank({ ...bank, bankName: e.target.value })} />
                </div>
              </div>
              <div className="nsp-form-row cols-3">
                <div>
                  <label className="nsp-label">Account Number <span className="req">*</span></label>
                  <input className="nsp-input" value={bank.account} onChange={(e) => setBank({ ...bank, account: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">IFSC Code <span className="req">*</span></label>
                  <input className="nsp-input" value={bank.ifsc} onChange={(e) => setBank({ ...bank, ifsc: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Account Type</label>
                  <select className="nsp-select" value={bank.type} onChange={(e) => setBank({ ...bank, type: e.target.value })}>
                    <option>Savings</option>
                    <option>Current</option>
                  </select>
                </div>
              </div>
            </fieldset>
          )}

          {step === 5 && (
            <fieldset className="nsp-fieldset">
              <legend>Document Upload</legend>
              <p className="text-[12.5px] text-slate-600 mb-2">
                Click <b>Upload</b> to simulate uploading a document. For this demo, any filename will be accepted.
              </p>
              <table className="nsp-table">
                <thead>
                  <tr>
                    <th>Document</th>
                    <th>File</th>
                    <th>Status</th>
                    <th style={{ width: 220 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <div className="font-semibold text-[#1e3a8a]">{d.name}</div>
                      </td>
                      <td className="font-mono text-[11.5px]">
                        {d.fileName || <span className="text-slate-400 italic">Not uploaded</span>}
                      </td>
                      <td>
                        <span
                          className={`nsp-status ${
                            d.status === "Uploaded"
                              ? "nsp-status-success"
                              : "nsp-status-pending"
                          }`}
                        >
                          {d.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          <label className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px] cursor-pointer">
                            {d.fileName ? "Re-upload" : "Upload"}
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleFile(d.id, f.name);
                              }}
                            />
                          </label>
                          {d.fileName && (
                            <button
                              onClick={() => alert(`Demo: Viewing ${d.fileName}`)}
                              className="nsp-btn nsp-btn-ghost !py-1 !px-2 !text-[11px]"
                            >
                              View
                            </button>
                          )}
                          {d.fileName && (
                            <button
                              onClick={() =>
                                setDocuments((ds) =>
                                  ds.map((x) =>
                                    x.id === d.id ? { ...x, fileName: "", status: "Pending" } : x
                                  )
                                )
                              }
                              className="nsp-btn nsp-btn-ghost !py-1 !px-2 !text-[11px] text-[#b91c1c]"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-2 text-[11.5px] text-slate-500">
                <b>Demo Note:</b> File uploads are simulated. No real file is stored or transmitted.
              </div>
            </fieldset>
          )}

          {step === 6 && (
            <div className="space-y-3">
              <div className="nsp-notice nsp-notice-info">
                <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <div>Please review the application below. Use <b>Previous</b> to edit any section, or <b>Final Submit</b> to submit.</div>
              </div>

              <PreviewSection title="Personal Information">
                <Detail k="Full Name" v={personal.fullName} />
                <Detail k="Date of Birth" v={personal.dob} />
                <Detail k="Gender" v={personal.gender} />
                <Detail k="Category" v={personal.category} />
                <Detail k="Mobile" v={personal.mobile} />
                <Detail k="Email" v={personal.email} />
                <Detail k="Domicile" v={personal.domicile} />
                <Detail k="Address" v={`${personal.address}, ${personal.district}, ${personal.state} - ${personal.pinCode}`} />
              </PreviewSection>

              <PreviewSection title="Academic Information">
                <Detail k="Institution" v={academic.institution} />
                <Detail k="Institution Code" v={academic.institutionCode} />
                <Detail k="Course" v={academic.course} />
                <Detail k="Branch" v={academic.branch} />
                <Detail k="Current Year" v={academic.currentYear} />
                <Detail k="Admission Year" v={academic.admissionYear} />
                <Detail k="Previous Qualification" v={academic.previousQualification} />
                <Detail k="Previous Percentage" v={`${academic.previousPercentage}%`} />
                <Detail k="Roll Number" v={academic.rollNumber} />
                <Detail k="Registration Number" v={academic.registrationNumber} />
                <Detail k="Hostel Status" v={academic.hostelStatus} />
              </PreviewSection>

              <PreviewSection title="Scholarship Information">
                <Detail k="Scheme" v={scheme.name} />
                <Detail k="Scheme Code" v={scheme.schemeCode} />
                <Detail k="Ministry" v={scheme.ministry} />
                <Detail k="Benefit" v={scheme.benefit} />
                <Detail k="Application Type" v="Fresh" />
                <Detail k="Academic Year" v={student.academicYear} />
              </PreviewSection>

              <PreviewSection title="Bank Information (Demo)">
                <Detail k="Account Holder" v={bank.holderName} />
                <Detail k="Bank Name" v={bank.bankName} />
                <Detail k="Account Number" v={bank.account} />
                <Detail k="IFSC" v={bank.ifsc} />
                <Detail k="Type" v={bank.type} />
              </PreviewSection>

              <PreviewSection title="Uploaded Documents">
                <ul className="text-[12.5px] space-y-0.5 text-slate-700">
                  {documents.map((d) => (
                    <li key={d.id}>
                      {d.fileName ? "✓" : "✗"} <b>{d.name}:</b>{" "}
                      {d.fileName || <span className="text-red-600">Not uploaded</span>}
                    </li>
                  ))}
                </ul>
              </PreviewSection>

              <div className="border border-slate-200 p-3 bg-slate-50">
                <h3 className="font-semibold text-[#1e3a8a] mb-1">Declaration</h3>
                <p className="text-[12.5px] text-slate-700 mb-2">
                  I hereby declare that all the information furnished above is true and correct to the best of
                  my knowledge. I understand that any false information may lead to rejection of this
                  application. I agree to the terms and conditions of the scholarship scheme.
                </p>
                <label className="flex items-start gap-2 text-[12.5px] font-semibold">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={declaration}
                    onChange={(e) => setDeclaration(e.target.checked)}
                  />
                  <span>
                    I confirm that the information entered in this academic demonstration is correct.
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap gap-2 justify-between">
                <button onClick={prev} className="nsp-btn nsp-btn-secondary">← Edit Application</button>
                <button
                  onClick={submit}
                  disabled={!declaration}
                  className="nsp-btn nsp-btn-success"
                >
                  Final Submit
                </button>
              </div>
            </div>
          )}
        </div>
        {step < 7 && (
          <div className="border-t border-slate-200 px-3 py-3 flex items-center justify-between bg-slate-50 flex-wrap gap-2">
            <div className="flex gap-2">
              <button onClick={prev} disabled={step === 1} className="nsp-btn nsp-btn-secondary">
                ← Previous
              </button>
              <button onClick={saveDraft} className="nsp-btn nsp-btn-ghost">
                Save Draft
              </button>
            </div>
            <button onClick={next} className="nsp-btn nsp-btn-primary">
              {step === 6 ? "Final Submit →" : "Save & Continue →"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function Detail({ k, v, mono }: { k: string; v: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex justify-between border-b border-slate-100 py-1.5">
      <span className="text-slate-500 text-[12px]">{k}</span>
      <span className={`font-semibold text-slate-800 text-[12.5px] text-right ${mono ? "font-mono" : ""}`}>{v}</span>
    </div>
  );
}

function DetailRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center px-3 py-2 border-b border-slate-200 last:border-b-0">
      <span className="text-[12.5px] text-slate-600">{k}</span>
      <span className="text-[12.5px] font-semibold text-[#1e3a8a]">{v}</span>
    </div>
  );
}

function PreviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-slate-200">
      <div className="bg-[#1e3a8a] text-white text-[12px] font-semibold px-3 py-1.5 uppercase tracking-wider">
        {title}
      </div>
      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4">{children}</div>
    </div>
  );
}
