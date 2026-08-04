# National Scholarship Demo Portal (Academic Prototype)

> **DEMO SCHOLARSHIP PORTAL — Academic Prototype — Not an official Government of India website.**
>
> All data shown is fictional and used for academic demonstration only. Do not enter real Aadhaar, bank or OTP credentials.

A high-fidelity, responsive, **NSP-style** student scholarship portal built as an academic demo. It reproduces the workflow, information architecture, density, and visual structure of India's National Scholarship Portal (NSP) so a reviewer can perform the full student journey end-to-end.

---

## 🌟 Overview

**National Scholarship Demo Portal** is a single-page, multi-page interactive prototype that walks through every step of an NSP-style scholarship application:

```text
Home
  → Student Registration / OTR
  → Login
  → Student Dashboard
  → Profile
  → Schemes (browse)
  → Scheme Details
  → Eligibility Checker
  → Apply (7-step wizard)
  → Documents Upload
  → Preview
  → Final Submission
  → My Applications
  → Application Tracking (timeline)
  → Payment Status
  → Renewal
  → Grievance
  → Logout
```

All buttons, navigation items, search, filters, eligibility checks, file uploads (simulated), draft saving, final submit, grievance generation, payment tracking and logout work inside the prototype.

---

## 🛠 Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + a custom NSP-style CSS layer (no glassmorphism, dense forms, blue action buttons, status chips, breadcrumbs, etc.)
- **State:** React Context (persisted to `localStorage`)
- **Icons:** Inline SVGs (no external icon dependency)

---

## 🚀 Quick Start

```bash
npm install
npm run dev
# open http://localhost:3000
```

### Demo Credentials

| Field    | Value             |
| -------- | ----------------- |
| Student ID | `DEMO20260001` |
| Password  | `Student@123`     |

> Use the **Use Demo Credentials** button on the login page for one-click prefill.

---

## 🧪 Demo Application IDs (for `Track Application`)

- `NSP-DEMO-2026-458921` — Department Verification
- `NSP-DEMO-2025-339201` — Payment Credited
- `NSP-DEMO-2025-100821` — Approved

---

## 📁 Routes

### Public
| Path | Description |
| --- | --- |
| `/` | Home — government-style landing with service tiles & announcements |
| `/about` | About the demo |
| `/schemes` | All 12 demo schemes with filters & tabs |
| `/schemes/[id]` | Detailed scheme page (eligibility, documents, FAQ) |
| `/track` | Public application status tracker |
| `/contact` | Contact form (demo) |
| `/faq` | FAQ by category |
| `/student/login` | Student login |
| `/student/register` | OTR / 4-step registration |

### Student (auth-gated, persistent sidebar)
| Path | Description |
| --- | --- |
| `/student` | Dashboard with summary cards, quick actions, recommended schemes |
| `/student/profile` | Profile editor (8 sections, completion bar) |
| `/student/schemes` | Eligible schemes for the student |
| `/student/eligibility` | Interactive eligibility checker |
| `/student/apply` | 7-step application form (Personal → Final Submit) |
| `/student/applications` | My applications table |
| `/student/applications/[id]` | Tracking timeline + payment details |
| `/student/renewal` | Renewal application |
| `/student/documents` | Document centre (upload, replace, view, delete) |
| `/student/payment` | PFMS-style payment timeline |
| `/student/grievance` | Raise + track grievances |
| `/student/notifications` | Notification centre (read/unread) |
| `/student/help` | Student-facing FAQ |
| `/student/logout` | Logout handler |

---

## 🗂 Project Structure

```
src/
  app/
    (public)/            # Public pages (uses PublicHeader + PublicFooter)
      page.tsx           # Home
      about/             schemes/  schemes/[id]/  track/  contact/  faq/
      api-explorer/      # Live API docs with Try-it
    student/             # Student portal (uses StudentHeader + StudentSidebar)
      layout.tsx         # Auth gate
      login/  register/  # Public student pages
      page.tsx           # Dashboard
      profile/  schemes/  eligibility/  apply/
      applications/  applications/[id]/
      renewal/  documents/  payment/  grievance/  notifications/  help/
      api-keys/          # Mint / revoke API keys (UI for the API)
    api/v1/              # Demo REST API for external software
      health/  schemes/  schemes/[id]/
      applications/  applications/[id]/
      admin/keys/        # Mint + list + revoke API keys
    globals.css          # NSP design system
    layout.tsx           # Root
  components/portal/
    PublicHeader.tsx     PublicFooter.tsx  StudentHeader.tsx
    StudentSidebar.tsx   Breadcrumb.tsx    PageHeader.tsx
    DemoBanner.tsx
  context/
    PortalContext.tsx    # State + localStorage persistence
  lib/
    portal/data.ts       # 12 schemes, demo student, applications, etc.
    portal/apiStore.ts   # JSON-file storage + API key auth for the demo API
    utils.ts             # cn(), formatDate(), classFromStatus()
```

---

## 🔌 Demo REST API (`/api/v1`)

The portal exposes a small REST API so an external script (your friend's software, a CI job, etc.) can list schemes and submit applications on behalf of students. **All endpoints (except `/health`) require an API key in the `X-API-Key` header.**

### Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET`  | `/api/v1/health` | Health check (no auth) |
| `GET`  | `/api/v1/schemes` | List schemes. Optional query: `category`, `type`, `level`, `status`, `eligibleFor` |
| `GET`  | `/api/v1/schemes/{id}` | Single scheme with full details |
| `POST` | `/api/v1/applications` | Submit a fresh or renewal application |
| `GET`  | `/api/v1/applications?studentName=...` | List applications for a student |
| `GET`  | `/api/v1/applications/{id}` | Fetch one application |
| `PATCH`| `/api/v1/applications/{id}` | Advance status (e.g. `Institute Verification`, `Approved`, `Payment Credited`) |
| `GET`  | `/api/v1/admin/keys` | List all API keys (admin only) |
| `POST` | `/api/v1/admin/keys` | Mint a new API key (admin only) |
| `DELETE`| `/api/v1/admin/keys?id=...` | Revoke a key (admin only) |

Full docs and a Try-it panel: **`/api-explorer`** in the running app.

### Quick start

1. **Mint a key** (in the running app, click the *API Keys* sidebar item, or via curl):
   ```bash
   curl -X POST http://localhost:3000/api/v1/admin/keys \
     -H "Content-Type: application/json" \
     -H "X-Admin-Secret: nsp_demo_admin_secret_change_me" \
     -d '{"label":"My script"}'
   # → returns { key: {...}, apiKey: "nsp_demo_sk_live_..." }
   ```
2. **Use the key** (e.g. submit an application):
   ```bash
   curl -X POST http://localhost:3000/api/v1/applications \
     -H "Content-Type: application/json" \
     -H "X-API-Key: nsp_demo_sk_live_..." \
     -d '{
       "schemeId": "tech-edu-2026",
       "student": { "fullName": "Priya Sharma", "category": "OBC" },
       "academic": { "course": "Diploma in Computer Networking" }
     }'
   # → returns { application: { id: "NSP-DEMO-2026-XXXXXX", status: "Submitted", ... } }
   ```

### Demo / safety notes

- All keys are prefixed `nsp_demo_sk_live_` so they cannot be confused with any real production credential.
- Keys are stored hashed (SHA-256) in `.data/api-store.json`. The raw key is returned **once** at mint time and cannot be retrieved later.
- Rate limiting: 10 failed authentication attempts per minute per key, then the key is temporarily locked.
- Storage is a single local JSON file — fine for a demo, **not** for any real workload.
- No real Aadhaar, bank, or OTP data is accepted. Use the demo values shown in the API Explorer.
- Set the `ADMIN_SECRET` env var (see `.env.example`) before deploying anywhere shared.

---

## 🔒 Safety & Demo Discipline

- ✅ No real Aadhaar, OTP, or bank credentials are requested or stored.
- ✅ Every page shows a visible **DEMO / ACADEMIC PROTOTYPE** notice.
- ✅ The footer and registration pages explicitly say "use only fictional values".
- ✅ The portal does **not** submit data to any real government system.
- ✅ Mock captcha, mock OTP (482915), and demo bank details are clearly labelled.
- ✅ All identifiers (`OTR-DEMO-…`, `NSP-DEMO-…`, `GRV-DEMO-…`, `DEMO-PFMS-…`) are clearly fictional.

---

## 📜 License

MIT — Created for academic study of NSP-style government scholarship portals.
