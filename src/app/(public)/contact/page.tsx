"use client";

import { useState } from "react";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) return;
    setSubmitted(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setTimeout(() => setSubmitted(false), 6000);
  };

  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]} />
      <PageHeader
        title="Contact Us"
        subtitle="Reach out to the demo helpdesk. The form below is for academic demonstration only."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className="nsp-card">
          <div className="nsp-card-header">Demo Helpdesk</div>
          <div className="nsp-card-body text-[12.5px] text-slate-700 space-y-2">
            <p><b>Toll Free (Demo):</b><br />1800-000-0000</p>
            <p><b>Email (Demo):</b><br />helpdesk.demo@example.in</p>
            <p><b>Working Hours:</b><br />Mon – Fri, 10:00 AM to 5:00 PM</p>
            <p><b>Address (Demo):</b><br />Demo Scholarship Cell,<br />Ministry of Education (Academic Demo),<br />Demo Bhavan, New Delhi – 110001</p>
          </div>
        </section>

        <section className="nsp-card lg:col-span-2">
          <div className="nsp-card-header">Send us a Message (Demo)</div>
          <form onSubmit={submit} className="nsp-card-body space-y-3">
            <div className="nsp-form-row cols-2">
              <div>
                <label className="nsp-label">Name <span className="req">*</span></label>
                <input className="nsp-input" value={name} onChange={(e)=>setName(e.target.value)} required />
              </div>
              <div>
                <label className="nsp-label">Email <span className="req">*</span></label>
                <input className="nsp-input" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required />
              </div>
            </div>
            <div>
              <label className="nsp-label">Subject <span className="req">*</span></label>
              <input className="nsp-input" value={subject} onChange={(e)=>setSubject(e.target.value)} required />
            </div>
            <div>
              <label className="nsp-label">Message <span className="req">*</span></label>
              <textarea className="nsp-textarea" rows={5} value={message} onChange={(e)=>setMessage(e.target.value)} required />
            </div>
            {submitted && (
              <div className="nsp-notice nsp-notice-success">
                <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <div>Your demo message has been recorded. This is a simulation only.</div>
              </div>
            )}
            <button type="submit" className="nsp-btn nsp-btn-primary">Submit (Demo)</button>
          </form>
        </section>
      </div>
    </div>
  );
}
