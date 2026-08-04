import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";

export default function AboutPage() {
  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About" }]} />
      <PageHeader
        title="About the Demo Scholarship Portal"
        subtitle="An academic prototype modelled on the National Scholarship Portal (NSP) workflow."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className="lg:col-span-2 nsp-card">
          <div className="nsp-card-header">Background</div>
          <div className="nsp-card-body space-y-3 text-[13px] text-slate-700 leading-relaxed">
            <p>
              The <b>National Scholarship Demo Portal</b> is an academic prototype that
              recreates the information architecture, workflow, and visual style of a
              national-scale scholarship portal for learning purposes.
            </p>
            <p>
              The prototype demonstrates the full student journey from <b>One Time
              Registration (OTR)</b> through eligibility checks, multi-step application
              submission, document upload, institute &amp; department verification, and
              scholarship payment tracking.
            </p>
            <div className="nsp-notice nsp-notice-warn">
              <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <div>
                <b>Disclaimer —</b> This website is <u>not</u> operated by the Government of
                India. It is an academic demonstration only.
              </div>
            </div>
            <p>
              The portal presents fictional but realistic schemes, fictional student
              profiles, and simulates a verification chain without connecting to any
              real government system.
            </p>
          </div>
        </section>

        <section className="nsp-card">
          <div className="nsp-card-header">Key Features (Demo)</div>
          <div className="nsp-card-body text-[12.5px] space-y-2 text-slate-700">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>OTR-based single-sign-on for all schemes</li>
              <li>Multi-step application form with draft saving</li>
              <li>Document upload with status simulation</li>
              <li>Eligibility checker using deterministic rules</li>
              <li>Application tracking timeline</li>
              <li>Renewal flow for previous recipients</li>
              <li>Payment status &amp; transaction demo</li>
              <li>Grievance submission and tracking</li>
            </ul>
          </div>
        </section>

        <section className="nsp-card lg:col-span-3">
          <div className="nsp-card-header">Demo Workflow</div>
          <div className="nsp-card-body">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[12.5px]">
              {[
                ["Step 1", "OTR / Registration", "Generate a unique OTR (demo)."],
                ["Step 2", "Login", "Use Student ID + Password (demo)."],
                ["Step 3", "Profile", "Complete personal, academic & bank details."],
                ["Step 4", "Schemes", "Browse all 12 demo scholarship schemes."],
                ["Step 5", "Eligibility", "Run the eligibility checker (demo)."],
                ["Step 6", "Apply", "Multi-step application with draft saving."],
                ["Step 7", "Documents", "Upload required certificates."],
                ["Step 8", "Submit & Track", "Get application ID, track via timeline."],
              ].map(([step, title, desc]) => (
                <div key={step} className="border border-slate-200 p-3 bg-slate-50">
                  <div className="text-[10.5px] uppercase font-bold tracking-wider text-[#1d4ed8]">
                    {step}
                  </div>
                  <div className="font-semibold text-[#1e3a8a] mt-0.5">{title}</div>
                  <div className="text-slate-600 mt-1 text-[11.5px]">{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="nsp-card lg:col-span-3">
          <div className="nsp-card-header">Demo Credentials</div>
          <div className="nsp-card-body text-[13px] text-slate-700">
            <table className="nsp-table">
              <tbody>
                <tr>
                  <th className="w-44">Student ID</th>
                  <td className="font-mono text-[12.5px]"><b>DEMO20260001</b></td>
                </tr>
                <tr>
                  <th>Password</th>
                  <td className="font-mono text-[12.5px]"><b>Student@123</b></td>
                </tr>
                <tr>
                  <th>OTR</th>
                  <td className="font-mono text-[12.5px]">OTR-DEMO-2026-001234</td>
                </tr>
                <tr>
                  <th>Academic Year</th>
                  <td className="font-mono text-[12.5px]">2026-27</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
