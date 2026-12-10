# EduAI — Tech Stack Details

> **Owner:** Architect  
> **Last Reviewed:** 2026-11-20

## Frontend
- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS + shadcn/ui component library
- **PDF Viewer:** react-pdf / PDF.js
- **Image Viewer:** react-zoom-pan-pinch
- **Charts:** Recharts or Chart.js
- **Form Handling:** React Hook Form + Zod validation
- **State Management:** React Server Components + minimal client state (Zustand if needed)

## Backend
- **Framework:** FastAPI (Python 3.12+)
- **ORM:** SQLAlchemy 2.0 (async)
- **Migrations:** Alembic
- **Validation:** Pydantic v2
- **Auth:** Firebase Admin SDK (token verification)
- **Task Queue:** Google Cloud Tasks (or Pub/Sub for fan-out)
- **File Handling:** google-cloud-storage SDK

## AI / ML
- **Primary Model:** Gemini 1.5 Flash (cost-effective, multimodal)
- **Fallback Model:** Gemini 1.5 Pro (complex cases)
- **SDK:** google-generativeai (Python) or Vertex AI SDK
- **Output Format:** Structured JSON via `response_mime_type="application/json"` + `response_schema`
- **Prompt Management:** Versioned markdown files in `prompts/` directory
- **Evaluation:** Custom eval harness against `evals/` dataset

## Infrastructure (GCP)
- **Compute:** Cloud Run (auto-scaling, min 0 instances for dev)
- **Database:** Cloud SQL for PostgreSQL 16
- **Storage:** Google Cloud Storage (Standard tier)
- **Auth:** Firebase Authentication
- **Secrets:** GCP Secret Manager
- **CI/CD:** Cloud Build or GitHub Actions → Cloud Run deploy
- **Monitoring:** Cloud Logging, Cloud Monitoring, Error Reporting
- **DNS:** Cloud DNS or Cloudflare (if custom domain)
