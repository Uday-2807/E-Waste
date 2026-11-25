# EcoLoop — E-Waste Management & Circular Economy Platform

> **Academic Capstone Project (Second-Year Engineering)**  
> Built with React (Vite), React Router DOM, Lucide Icons, and Vanilla CSS3.

---

## 🌿 1. Project Overview

**EcoLoop** is a responsive, student-built sustainability platform designed to solve the growing crisis of consumer electronic waste (e-waste). It unites:

1. **AI Smart Device Categorization**: An interactive computer-vision scanning prototype that detects obsolete electronics (laptops, phones, circuit boards, monitors, cables), generates handling tips, and auto-populates collection logistics.
2. **Doorstep E-Waste Logistics**: A streamlined scheduling workflow for citizens to book verified collections with time windows, contact details, and Indian PIN code routing.
3. **Interactive Data-Wipe Guidelines**: Comprehensive, OS-specific educational sanitization checklists (Windows, macOS, Android, iOS, and External Storage) guiding users through account unlinking, factory resetting, and cryptographic volume erasure before handover.
4. **Circular Component Marketplace**: A marketplace for tested, salvaged computer parts (laptop RAM, cooling fans, copper heatsinks, displays, PCBs, and 18650 cells) with stock tracking and simulated checkout.
5. **Verified Disposal Certificates**: Official green sustainability certificates detailing recovered metals (copper, aluminum, gold), plastic fractions, CO₂ avoided, and client-side downloadable PDF certificates.
6. **Role-Based Portals**: Tailored interfaces for Citizens (**Customer**), Authorized E-Waste Facilities (**Recycler**), and Municipal Compliance Auditors (**Admin**).

---

## 🚀 2. Quick Start & Execution

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher

### Installation & Launch

```bash
# 1. Install dependencies
npm install

# 2. Configure Supabase environment variables
cp .env.example .env
# Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env

# 3. Run the database schema in Supabase SQL Editor
# Paste and execute supabase/schema.sql

# 4. Run the Vite development server
npm run dev

# 5. Build for production
npm run build
```

Once running, navigate to the local URL (typically `http://localhost:3000` or `http://localhost:5173`).

---

## 🔑 3. Demo Login Credentials & Roles

EcoLoop includes pre-configured demo evaluation profiles accessible via the **Sign In** page with convenient **1-Click Quick Login** buttons:

| Role | Demo Email | Password | Dashboard Route | Intended Function |
| :--- | :--- | :--- | :--- | :--- |
| **Customer** | `user@ecoloop.in` | `demo123` | `/dashboard` | Citizen scheduling pickups, tracking orders & certificates |
| **Recycler** | `recycler@ecoloop.in` | `demo123` | `/recycler-dashboard` | Facility technician updating intake batches & listing parts |
| **Admin** | `admin@ecoloop.in` | `demo123` | `/admin-dashboard` | Regulatory auditor inspecting state permits & platform metrics |

> **Backend & Security Note**: EcoLoop uses **Supabase** (PostgreSQL + Auth + Row-Level Security) for authentication, user profiles, pickups, marketplace inventory, orders, and disposal certificates, with automatic `localStorage` fallback for offline/demo evaluation. Passwords are never stored in `localStorage`.

---

## 📁 4. Project Directory Structure

```text
ecoloop/
├── .env.example               # Environment variable template for Supabase keys
├── package.json               # Project dependencies (React 18, Vite, Supabase, Lucide, jsPDF)
├── vite.config.js             # Vite configuration with React plugin
├── index.html                 # HTML entry point with Manrope typography
├── README.md                  # Comprehensive documentation and project guide
├── supabase/
│   └── schema.sql             # PostgreSQL schema, RLS policies, triggers & seed data
├── public/
│   └── images/                # Static assets & illustrations
└── src/
    ├── main.jsx               # Application mount point
    ├── App.jsx                # Router configuration & route guards
    ├── App.css                # App-level wrapper & top demo announcement bar
    ├── index.css              # Design tokens, CSS variables, and typography reset
    ├── lib/
    │   └── supabaseClient.js  # Configured Supabase JS client
    ├── components/
    │   ├── ButterflyCanvas.jsx # Interactive pointer-following footer butterflies
    │   ├── Navbar.jsx         # Sticky navigation with mobile drawer & cart counter
    │   ├── Footer.jsx         # Footer with green mission & academic disclaimers
    │   ├── PageContainer.jsx  # Reusable centered container layout
    │   ├── SectionHeading.jsx # Consistent eyebrow, title, and subtitle headings
    │   ├── FeatureCard.jsx    # Hoverable capability cards
    │   ├── StatCard.jsx       # Environmental impact statistic cards
    │   ├── StatusBadge.jsx    # Status pills (Requested, Scheduled, Verified, etc.)
    │   ├── EmptyState.jsx     # Friendly zero-data fallback states
    │   ├── LoadingSpinner.jsx # Pure CSS animated loader
    │   ├── Modal.jsx          # Accessible dialog with ESC key listener
    │   └── ProtectedRoute.jsx # Client-side role authorization guard
    ├── pages/
    │   ├── Home.jsx           # Landing page (Hero, stats, services, how it works)
    │   ├── AIScan.jsx         # Computer-vision camera & upload scanning interface
    │   ├── Pickup.jsx         # Doorstep collection booking with form validation
    │   ├── MyPickups.jsx      # Collection tracker with status & cancellation modal
    │   ├── DataWipe.jsx       # OS sanitization checklists with progress persistence
    │   ├── Marketplace.jsx    # Reusable component catalog with search & filters
    │   ├── ComponentDetails.jsx # Detailed specs, test logs & battery precautions
    │   ├── Cart.jsx           # Cart line items, stock checks & simulated checkout
    │   ├── Orders.jsx         # Local order ledger with tracking codes
    │   ├── Certificates.jsx   # Green sustainability certificates & lifecycle
    │   ├── CertificateDetails.jsx # Official parchment view & PDF download
    │   ├── Login.jsx          # Sign in with 1-click evaluation shortcuts
    │   ├── Signup.jsx         # Citizen registration form
    │   ├── Dashboard.jsx      # Customer dashboard
    │   ├── RecyclerDashboard.jsx # Recycler in-intake & salvaged component listing
    │   ├── AdminDashboard.jsx # Municipal compliance auditor portal
    │   └── NotFound.jsx       # 404 error page
    ├── data/
    │   ├── sampleComponents.js # Reusable component inventory (RAM, fans, screens)
    │   ├── samplePickups.js    # Simulated doorstep collection records
    │   ├── sampleCertificates.js # Certified recycling certificates & material metrics
    │   └── sanitizationGuides.js # Step-by-step OS sanitization procedures
    ├── services/
    │   ├── mockAIService.js   # Simulates neural network device classification
    │   ├── storageService.js  # Safe localStorage wrapper with JSON parsing
    │   ├── pickupService.js   # Pickup CRUD & lifecycle state transitions
    │   ├── marketplaceService.js # Inventory, cart limits & order deductions
    │   └── certificateService.js # Certificate generation & jsPDF download
    ├── hooks/
    │   ├── useLocalStorage.js # State synchronizer with browser storage
    │   └── useAuth.js         # Demo authentication context & role management
    ├── utils/
    │   ├── formatCurrency.js  # Formats amounts into Indian Rupees (INR, ₹)
    │   ├── formatDate.js      # Formats dates into friendly strings
    │   └── validation.js      # Validates Indian mobile numbers, PINs & emails
    └── styles/
        ├── navbar.css
        ├── footer.css
        ├── components.css
        ├── home.css
        ├── scan.css
        ├── pickup.css
        ├── datawipe.css
        ├── marketplace.css
        ├── dashboard.css
        ├── auth.css
        └── certificate.css
```

---

## 🎨 5. Design System & Visual Palette

| Token | Hex Value | Usage |
| :--- | :--- | :--- |
| **Primary Green** | `#21834B` | Primary CTAs, active highlights, badges |
| **Dark Green** | `#143B26` | Headings, hero gradients, accents |
| **Light Green** | `#EFF9F0` | Pill backgrounds, card highlights |
| **Background** | `#FAFCFA` | Global body background |
| **White Cards** | `#FFFFFF` | Elevated surfaces and containers |
| **Main Text** | `#20372B` | High-contrast readable typography |
| **Secondary Text**| `#647268` | Paragraphs, labels, and metadata |
| **Borders** | `#E4ECE5` | Clean division lines and outlines |
| **Warning Amber** | `#D97706` | Precautionary notices & battery alerts |
| **Error Muted Red**| `#DC2626` | Validation errors & cancellations |

---

## 🔬 6. Key Demonstration Features

### A. AI Smart Scan (`/scan`)
* **Camera Capture**: Interacts with the browser's `navigator.mediaDevices.getUserMedia` API with camera track shutoff on close/unmount.
* **Image Upload**: Accepts device photos via `<input type="file">` and renders previews using object URLs.
* **Laser Scan Animation**: Visual feedback indicating automated hardware feature extraction.
* **Category Correction**: Editable form fields allowing users to correct or refine the AI prediction before scheduling.
* **Data Handoff**: Auto-populates the `/pickup` page via React Router state and session storage.

### B. Doorstep E-Waste Pickup (`/pickup`)
* Validates 10-digit Indian mobile numbers (`/^[6-9]\d{9}$/`) and 6-digit PIN codes.
* Prevents scheduling pickups in the past with dynamic HTML5 date limits.
* Sticky summary sidebar offering a live preview of the entered details.
* Generates a unique tracking reference (e.g., `ECL-PK-2026-881`).

### C. Data-Wipe Guidelines (`/data-wipe`)
* 5 distinct hardware targets: **Windows**, **macOS**, **Android**, **iOS**, and **External Storage**.
* Technical explanations contrasting flash SSD cell wear vs mechanical HDD magnetic degaussing.
* Interactive checkboxes that persist progress in `localStorage` under the clear label *"User marked complete"*.

### D. Salvaged Marketplace & Cart (`/marketplace`, `/cart`, `/orders`)
* Full catalog filtering by Category, Price (Low/High), and Name search.
* Enforces sample inventory limits (prevents adding more units than available).
* Dedicated precautions for harvested Lithium-Ion 18650 cells.
* Real-time cart calculation and order tracking.

### E. Green Certificates & PDF Download (`/certificates`)
* Displays the 4-stage lifecycle: **Pickup Requested &rarr; Collected &rarr; Recycler Verification &rarr; Certificate Issued**.
* Client-side PDF generation using **jsPDF** with double border framing, auditor signatures, recovery metrics, and tamper hash stamp.

---

## ⚠️ 7. Backend Architecture & Scope

1. **Supabase PostgreSQL & RLS (`supabase/schema.sql`)**: Stores `profiles`, `pickups`, `components`, `orders`, `order_items`, and `certificates` with Row-Level Security policies enforcing role-based access (`Customer`, `Recycler`, `Admin`) and an automatic `on_auth_user_created` profile trigger.
2. **Supabase Authentication (`src/hooks/useAuth.js`)**: Supports real email/password sign-up and sign-in via Supabase Auth, optional email confirmation handling, and 1-click demo evaluation shortcuts.
3. **Offline/Demo Resilience**: Services (`pickupService.js`, `marketplaceService.js`, `certificateService.js`) sync with Supabase while maintaining `localStorage` caching so the app remains responsive even without network connectivity.
4. **Simulated AI Inference**: The computer vision model in `mockAIService.js` simulates neural network latency and classification heuristics for frontend demonstration. A production AI pipeline can connect to a Vision API endpoint.

---

*EcoLoop &mdash; Engineering clean tech solutions for a circular tomorrow.*

