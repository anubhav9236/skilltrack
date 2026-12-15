# 🎯 SkillTrack — Student Performance & Career Management Platform

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Appwrite](https://img.shields.io/badge/Appwrite-TablesDB_17.0-F02E65?logo=appwrite&logoColor=white)](https://appwrite.io)
[![Live Demo](https://img.shields.io/badge/Live_Website-skilltrack--seven--blush.vercel.app-success?logo=vercel&logoColor=white)](https://skilltrack-seven-blush.vercel.app/)

**SkillTrack** is a full-stack Student Performance, Skill Development, and Career Management SaaS platform built for college students and early-career builders. It brings academic CGPA tracking, verified vs. self-reported skill assessments, curated student opportunities, application pipeline & calendar management, learning resources, and downloadable PDF progress reports into one private, accessible workspace.

🔗 **Live Website:** https://skilltrack-seven-blush.vercel.app/  
📂 **GitHub Repository:** https://github.com/anubhav9236/skilltrack

---

## 📸 Product Screenshots

### SaaS Landing Page
![SkillTrack Landing Page](public/screenshots/landing-dark.png)

### Student Dashboard (Dark Mode)
![SkillTrack Dashboard](public/screenshots/dashboard-dark.png)

### Student Performance Detector
![SkillTrack Performance Detector](public/screenshots/performance-dark.png)

### Verified Opportunities Hub
![SkillTrack Opportunities Hub](public/screenshots/opportunities-dark.png)

### Student Free & Proposed Pro Pricing (Light Mode)
![SkillTrack Pricing](public/screenshots/pricing-light.png)

---

## 🌟 Core Features

- **📊 Personalized Student Dashboard:** Live academic standing, skill development overview, weekly/monthly activity metrics, recent activity feed, upcoming deadlines, and personalized learning next steps—strictly derived from real user data.
- **📈 Student Performance Detector:**
  - Semester-wise and subject-wise academic records with automatic CGPA (10-point / 4-point) and percentage calculations.
  - Skill assessments across Technical, Programming, Problem Solving, Communication, and Project Experience.
  - Strict separation of **self-reported skills** from **verified assessment results** (including built-in interactive diagnostic checks) with source & date attribution.
  - Evidence-backed strengths, improvement areas, and ethical fair-use disclosures.
- **🧭 Verified Opportunities Hub:** Filterable directory of internships, hackathons, scholarships, online courses, competitions, certifications, and student programs with location, remote/hybrid/on-site mode, eligibility, verification dates, official source links, and issue reporting.
- **💼 Application Pipeline & Calendar Tracker:** Track applications across `Interested`, `Planning to Apply`, `Applied`, `Under Review`, `Interview`, `Selected`, `Rejected`, and `Withdrawn`, with follow-up reminders, timestamped status history, and an interactive monthly Calendar View.
- **✨ Explainable Career Recommendations:** Recommends opportunities and learning guides based on career paths, skills, and projects, displaying clear *"Why this is recommended"* reasons.
- **📚 Learning Resource Center:** Original SkillTrack study checklists and attributed open documentation with search, category filters, bookmarking, and completion tracking.
- **📑 Analytics & Downloadable PDF Reports:** Academic trends, skill gap comparisons, application status breakdowns, print view, and one-click `.pdf` progress report export.
- **🔔 Smart Notifications & Student Profile:** Configurable deadline/follow-up/learning reminders, plus editable college, degree, projects, and certifications portfolio.
- **🛡️ Security, RBAC & Privacy:** Appwrite Authentication with row-level permissions (`Permission.read(Role.user(userId))`), URL scheme sanitization (`http`/`https` only), Vercel security headers, role-restricted `/admin` panel, and public legal/AdSense-readiness pages (`/about`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`).
- **💳 Monetization Architecture (Preview / Inactive Pending Approval):** Transparent Freemium + Student Pro `/pricing` page paired with server-side Razorpay order & HMAC-SHA256 webhook verification scaffolds (`api/payments/`), kept strictly disabled (`PAYMENTS_ENABLED !== 'true'`) until approved.

---

## 🛠️ Technology Stack

- **Frontend:** React 18, TypeScript 5.7, React Router v7, Vite 6
- **Styling & UI:** Tailwind CSS 3.4 (Light & Dark mode), Lucide React, Recharts, Canvas Confetti
- **Backend & Database:** Appwrite Cloud (Auth + Databases / TablesDB with Document-Level Security)
- **Serverless Payment Scaffold:** Vercel Serverless Functions (`api/payments/create-order.js`, `api/payments/webhook.js`)
- **Hosting & CI:** Vercel (`vercel.json` with SPA rewrites & HTTP security headers)

---

## 🚀 Installation & Local Setup

### Prerequisites
- Node.js `v18+` (tested on `v24.19.0`)
- npm `v9+`

### 1. Clone & Install
```powershell
git clone https://github.com/anubhav9236/skilltrack.git
cd skilltrack
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```powershell
Copy-Item .env.example .env
```

Set your public Appwrite client variables in `.env`:
```env
VITE_APPWRITE_ENDPOINT=https://nyc.cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_appwrite_project_id
VITE_APPWRITE_DATABASE_ID=skilltrack_db
VITE_APPWRITE_TABLE_ID=opportunities
```

### 3. Provision Appwrite Collections (Non-Destructive)
Run the included setup script with an Appwrite Server API Key (Database scopes only—never commit this key):
```powershell
node scripts/setup-db.mjs <PROJECT_ID> <APPWRITE_API_KEY> https://nyc.cloud.appwrite.io/v1
```
This non-destructively ensures `opportunities`, `student_profiles`, `academic_records`, and `skill_assessments` with document-level security enabled.

### 4. Run Development Server, Tests & Build
```powershell
npm run dev      # Start Vite dev server at http://localhost:5173
npm test         # Run core business logic & security validation tests
npm run build    # Typecheck (tsc -b) and build production bundle
```

---

## 🚢 Deployment (Vercel)
1. Connect the GitHub repository to Vercel (Framework Preset: **Vite**).
2. Add the 4 `VITE_APPWRITE_*` environment variables in Vercel Project Settings.
3. Register your Vercel production domain under **Appwrite Console → Project Overview → Web Platforms**.
4. *(Optional, pending approval)* To activate Razorpay checkout later, configure server-only Vercel env vars: `PAYMENTS_ENABLED=true`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `APPWRITE_API_KEY`.

---

## 📄 License
MIT License.
