# EduAI — System Architecture Overview

> **Owner:** Architect / Tech Lead  
> **Last Reviewed:** 2026-11-20  
> **Status:** Active — MVP Phase

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENTS (Browser)                            │
│         Admin Portal  ·  Teacher Dashboard  ·  Parent Portal        │
│                      Next.js on Cloud Run                           │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ HTTPS
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     API GATEWAY / BACKEND                            │
│                   FastAPI on Cloud Run                               │
│                                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────────────┐  │
│  │ Auth &   │  │ Student  │  │ Upload   │  │ AI Analysis        │  │
│  │ RBAC     │  │ Records  │  │ Service  │  │ Service            │  │
│  │          │  │ (CRUD)   │  │          │  │ (Gemini prompts)   │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────────────────┘  │
└─────┬──────────────┬──────────────┬──────────────┬─────────────────┘
      │              │              │              │
      ▼              ▼              ▼              ▼
┌──────────┐  ┌──────────┐  ┌──────────────┐  ┌──────────────────┐
│ Firebase │  │ Cloud SQL│  │ Cloud Storage │  │ Google AI Studio │
│ Auth /   │  │ Postgres │  │ (GCS)        │  │ Gemini API       │
│ Identity │  │          │  │ PDFs/Images  │  │                  │
└──────────┘  └──────────┘  └──────────────┘  └──────────────────┘
                                    │
                                    ▼
                            ┌──────────────┐
                            │ Cloud Tasks  │
                            │ / Pub/Sub    │
                            │ (Async Jobs) │
                            └──────────────┘
```

---

## Tech Stack (GCP-Native)

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | Next.js 14+, React, TypeScript, Tailwind CSS, shadcn/ui | Admin, Teacher, and Parent dashboards |
| **Backend API** | Python 3.12+, FastAPI | REST API, business logic, file orchestration |
| **Authentication** | Firebase Authentication / Google Identity Platform | Login, signup, RBAC (admin/teacher/parent) |
| **Database** | Cloud SQL for PostgreSQL 16 | Students, marks, schools, classes, exams |
| **File Storage** | Google Cloud Storage (GCS) | Uploaded PDFs, images, answer sheets |
| **AI / Vision** | Google AI Studio — Gemini 1.5 Flash/Pro (Multimodal) | Handwriting OCR, pattern detection, structured JSON output |
| **Async Processing** | Cloud Tasks / Pub/Sub | Background AI analysis of uploaded exam batches |
| **Hosting** | Google Cloud Run | Auto-scaling containerized services |
| **CI/CD** | Cloud Build / GitHub Actions | Automated build, test, deploy pipeline |
| **Secrets** | GCP Secret Manager | API keys, DB credentials — never in code |
| **Monitoring** | Cloud Logging + Cloud Monitoring | Error tracking, latency, usage |

---

## Data Flow: Teacher Uploads Exam Sheets

```
1. Teacher → uploads PDFs/images via dashboard
2. Frontend → sends files to signed GCS URL (direct upload)
3. Backend → saves metadata to Cloud SQL, publishes Cloud Task
4. Cloud Task → triggers AI Analysis Service
5. AI Service → sends image to Gemini API (multimodal vision)
6. Gemini → returns structured JSON (transcription + error patterns)
7. AI Service → saves results to Cloud SQL
8. Dashboard → Teacher/Parent sees marks + pattern analysis
```

---

## Service Boundaries

| Service | Owns | Talks To |
|---|---|---|
| **Auth Service** | User registration, login, role assignment, JWT tokens | Firebase Auth, Cloud SQL (user table) |
| **Student Records Service** | CRUD for students, classes, schools, marks | Cloud SQL |
| **Upload Service** | File ingestion, GCS signed URLs, upload status tracking | GCS, Cloud Tasks |
| **AI Analysis Service** | Gemini prompt execution, result parsing, pattern storage | Gemini API, Cloud SQL |

---

## Environments

| Environment | Purpose | Cloud Run Service Suffix |
|---|---|---|
| `dev` | Local development + Cloud Run dev revision | `-dev` |
| `staging` | Pre-production testing, sprint demos | `-staging` |
| `production` | Live users, behind feature flags | (default) |

---

## Key Constraints

- **No self-hosted models** in MVP — all AI goes through Gemini API.
- **No fine-tuning** in MVP — structured prompting + few-shot examples only.
- **Multi-tenancy** via school_id column, not separate databases.
- **All student data stays in GCP region** (UAE/ME region preferred).
- **File size limit:** 20 MB per upload (Cloud Run request limit).
