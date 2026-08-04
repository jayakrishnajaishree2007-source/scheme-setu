# Scheme Setu AI — AI-Native Scholarship Application Agent

> **HACKATHON DISCLAIMER**: Scheme Setu AI is a hackathon demonstration and is not affiliated with or endorsed by the National Scholarship Portal or the Government of India. Mock submission and tracking features do not submit or retrieve real government applications.

---

## 🌟 Overview

**Scheme Setu AI** is an AI-native scholarship application agent designed to make government and private scholarship discovery, document verification, application preparation, and tracking accessible, intuitive, and stress-free for Indian students.

### End-to-End User Journey

```text
Landing Page
    ↓
AI Conversational Profile Collection
    ↓
Document Locker & Verification
    ↓
OCR Field Extraction & Review
    ↓
Deterministic Eligibility Engine
    ↓
Scholarship Recommendation
    ↓
AI Auto Form Fill (Mock NSP Form)
    ↓
Application Review & Approval
    ↓
Cinematic Mock Submission
    ↓
Application Tracking Timeline
```

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 (Vanilla CSS Tokens, Dark Mode)
- **UI Components**: Custom Glassmorphism UI + shadcn/ui primitives
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **OCR Engine**: Unlimited OCR API Provider Adapter + Deterministic Demo Adapter

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+ or 20+
- npm 9+

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/your-org/scheme-setu-ai.git
cd scheme-setu-ai

# Install dependencies
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Define optional credentials (Demo Mode runs 100% locally without external keys):
```env
UNLIMITED_OCR_API_URL=https://api.unlimited-ocr.com/v1/extract
UNLIMITED_OCR_API_KEY=your_api_key_here
```

### 4. Running Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Automated Test Suite

Scheme Setu AI includes 120+ automated unit and integration tests across all prompt modules:

```bash
# Run Prompt 3 Profile Engine Tests
npx tsx src/lib/conversation/profileEngine.test.ts

# Run Prompt 4 Document Validation Tests
npx tsx src/lib/documents/validation.test.ts

# Run Prompt 5 OCR Unit Tests
npx tsx src/lib/ocr/ocr.test.ts

# Run Prompt 6 Eligibility Engine Tests
npx tsx src/lib/eligibility/eligibility.test.ts

# Run Prompt 7 Field Mapper Tests
npx tsx src/lib/application/fieldMapper.test.ts

# Run Prompt 8 Submission Tests
npx tsx src/lib/submission/submission.test.ts

# Run Prompt 9 Tracking Tests
npx tsx src/lib/tracking/tracking.test.ts

# Run Prompt 10 Demo & QA Integration Tests
npx tsx src/lib/demo/demo.test.ts

# Run Code Quality Linting
npm run lint

# Build Production Bundle
npm run build
```

---

## 🔒 Security & Privacy

- **Masked PII**: Full Aadhaar numbers are NEVER stored or displayed (`XXXX XXXX 4321`). Bank accounts are masked to `XXXXXX0123`.
- **Zero Console Logging**: Zero raw PII, OCR text, or API keys logged.
- **Local State Memory**: Application state lives strictly in client memory during the demo session.

---

## 🌐 Deployment

Deploy directly to **Vercel**:
```bash
npm run build
# Deploy to Vercel via CLI or GitHub integration
```

---

## 📜 License
MIT License — Created for Hackathon Demonstration Purposes.
