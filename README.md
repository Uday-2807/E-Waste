# EcoLoop — E-Waste Management & Circular Economy Platform

> **Academic Capstone Project — Second-Year Engineering**  
> A web platform for responsible electronic waste collection, recycling workflows, component reuse, and sustainability tracking.

## 1. Project Overview

**EcoLoop** is a web-based e-waste management platform designed to support the transition toward a circular economy. It connects customers, recycling facilities, and administrators through role-based workflows.

### Core Features

1. **AI Smart Device Scan** — Device image scanning and categorization through the AI service integration.
2. **Doorstep E-Waste Pickup** — Pickup scheduling, tracking, and cancellation.
3. **Data-Wipe Guidelines** — Operating-system-specific guidance for preparing devices for safe handover.
4. **Circular Component Marketplace** — Browse and manage reusable electronic components.
5. **Recycling Certificates** — Generate, store, view, and download disposal certificates as PDFs.
6. **Role-Based Dashboards** — Separate interfaces for Customers, Recyclers, and Admins.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 |
| Build tool | Vite |
| Routing | React Router DOM |
| Backend and database | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Authorization | Supabase Row-Level Security |
| Styling | CSS3 |
| Icons | Lucide React |
| PDF generation | jsPDF |
| AI service | Python-based service and model artifacts in `ai-service/` |

## 3. Installation and Execution

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- Supabase project
- Python environment if running the AI service

### Frontend Setup

Clone the repository:

```bash
git clone https://github.com/Uday-2807/E-Waste.git
cd E-Waste
```

Install dependencies:

```bash
npm install
```

Configure environment variables:

```bash
cp .env.example .env
```

Add the required Supabase project URL and anon key to `.env`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Run the database setup:

1. Open your Supabase project.
2. Navigate to SQL Editor.
3. Execute the database schema from `supabase/schema.sql`.
4. Verify that the required tables and Row-Level Security policies are configured.

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Open the local URL displayed by Vite in the terminal.

### AI Service

The repository includes an `ai-service/` directory containing the Python service and model artifacts.

The AI service must be configured and running separately for AI scanning to work. Follow the service's actual dependency and startup instructions before enabling the integration. Do not assume that starting the React frontend also starts the AI service.

## 4. User Roles

| Role | Main responsibilities |
|---|---|
| Customer | Schedule pickups, track requests, and view certificates |
| Recycler | Manage pickup processing, verify devices, and issue certificates |
| Admin | Access administrative dashboards and oversee platform activity |

User roles are managed through Supabase profiles and protected application routes.

> **Security:** New users should receive the intended default role through the backend profile creation process. Privileged roles must not be granted through unrestricted client-side registration.

## 5. Main Application Modules

### A. AI Smart Scan

- Device image upload and scanning interface.
- Device categorization and handling guidance.
- Integration with the separate AI service.
- Scan results can support the pickup workflow.

### B. Pickup Management

- Customer pickup scheduling.
- Pickup tracking using unique references.
- Pickup status management.
- Pickup cancellation workflow.
- Recycler verification workflow.

### C. Data-Wipe Guidelines

Provides educational device sanitization guidance for:

- Windows
- macOS
- Android
- iOS
- External storage

These guides are informational and should not be treated as a substitute for certified data-destruction procedures.

### D. Circular Component Marketplace

- Browse reusable electronic components.
- View component details.
- Filter and search inventory.
- Manage cart items.
- Access the checkout workflow.

**Implementation note:** Marketplace inventory and order persistence should be considered separately from the verified Supabase pickup and certificate workflows. Do not assume all checkout operations are fully persisted in the database.

### E. Recycling Certificates

The certificate workflow supports:

1. Pickup verification by a recycler.
2. Certificate generation.
3. Certificate storage in Supabase.
4. Certificate retrieval in the Certificates page.
5. PDF download.

Certificates contain available device, customer, recycler, and verification information. Fields without supplied data are displayed as not recorded rather than being populated with invented values.

## 6. Backend Architecture

### Supabase

EcoLoop uses Supabase for:

- User authentication.
- User profiles and role information.
- Pickup records.
- Certificate records.
- Database access controlled through Row-Level Security.

The database schema and policies are maintained in:

```text
supabase/schema.sql
```

### Certificate Workflow

The certificate service:

- Validates the pickup before issuing a certificate.
- Checks for an existing certificate associated with the pickup.
- Generates a certificate identifier.
- Generates a SHA-256 verification hash.
- Inserts the certificate into Supabase.
- Supports client-side PDF generation and download.

### AI Architecture

The AI service is maintained separately from the React frontend. Its availability and successful connection are required for live AI scanning.

## 7. Project Directory Overview

```text
E-Waste/
├── ai-service/
│   ├── main.py
│   ├── e_waste_classifier.keras
│   └── e_waste_classifier.onnx
├── public/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── services/
│   ├── styles/
│   └── utils/
├── supabase/
│   └── schema.sql
├── .env.example
├── package.json
├── vite.config.js
└── README.md
```

This is a high-level overview; individual files may change as development continues.

## 8. Testing and Verification

The following workflows have been tested during development:

- Customer pickup submission and tracking.
- Pickup cancellation.
- Recycler pickup status updates.
- Certificate generation and Supabase insertion.
- Certificate retrieval after page reload.
- Certificate PDF download.
- Marketplace and Admin dashboard workflows.

AI service availability should be tested independently because it depends on the separate Python service.

## 9. Future Improvements

- Complete persistent marketplace order management.
- Strengthen certificate verification and public verification access.
- Add validated recycler licensing and sanitization records.
- Improve environmental impact calculations using traceable data.
- Complete AI service deployment and integration.
- Expand automated testing and security validation.

## 10. Academic Project Disclaimer

EcoLoop is an academic engineering project demonstrating e-waste collection workflows, recycling management, and circular economy concepts. It is not a substitute for regulatory certification, professional data destruction, or legally authorized waste processing.

---

*EcoLoop — Engineering clean tech solutions for a circular tomorrow.*
