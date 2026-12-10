# EduAI — Google Buildathon Project Brief

> **Owner:** Yash (Founder)  
> **Last Reviewed:** 2026-11-20  
> **Status:** Active — Buildathon Build

---

## What We're Building

**EduAI** is an AI-powered Student ERP + Diagnostic Intelligence platform that:

1. **Tracks students across years** — a Class 7 teacher's observations don't vanish when the student moves to Class 8.
2. **Reads exam papers and finds patterns** — upload a PDF/photo of a student's exam, Gemini detects the recurring mistake patterns (conceptual gaps, not just red marks).
3. **Shows patterns to everyone who needs them** — teachers, parents, and the next year's teacher all see the same diagnostic picture.
4. **Counsels students on what subjects to pursue** — based on multi-year performance patterns, recommends subject streams (science/commerce/arts) and competitive exam readiness (UPSC, government exams).

## Target Users

| User | What They See | Core Pain Point Solved |
|---|---|---|
| **Admin** | School/class management, bulk upload, system overview | No centralized student data system |
| **Teacher** | Class dashboard, upload exams, view AI patterns, see historical context from previous teachers | "I don't know what this student struggled with last year" |
| **Parent** | Child's progress, mistake patterns, subject recommendations | "The report card says C but I don't know why or what to do" |

## The Five Pillars (Feature Map)

```
┌─────────────────────────────────────────────────────────────────┐
│                    PILLAR 1: CORE ERP                            │
│  Auth (admin/teacher/parent) · Student records · Class mgmt     │
│  Upload PDFs/images · Marks entry                               │
├─────────────────────────────────────────────────────────────────┤
│                PILLAR 2: AI PATTERN RECOGNITION                  │
│  Gemini reads exam sheets · Detects mistake types               │
│  Conceptual vs calculation vs careless errors                   │
│  Maps errors to prerequisite gaps                               │
├─────────────────────────────────────────────────────────────────┤
│              PILLAR 3: PATTERN DASHBOARDS                        │
│  Per-student pattern timeline · Per-class error heatmap         │
│  Exam-over-exam trend charts · Exportable reports               │
├─────────────────────────────────────────────────────────────────┤
│           PILLAR 4: CROSS-CLASS CONTINUITY                       │
│  Class 7 teacher's insights → visible to Class 8 teacher        │
│  Student's full diagnostic history travels with them            │
│  Teacher handoff notes + AI-generated student summary           │
├─────────────────────────────────────────────────────────────────┤
│           PILLAR 5: SUBJECT COUNSELING                           │
│  Strength/weakness profile across subjects                      │
│  Stream recommendation (science/commerce/arts)                  │
│  Competitive exam readiness indicator (UPSC/govt exams)         │
│  Personalized study path suggestions                            │
└─────────────────────────────────────────────────────────────────┘
```

## Scope: K-12 Now → UPSC/Govt Exams Next

| Phase | Target | What Changes |
|---|---|---|
| **Buildathon (now)** | K-12 (Class 7–12) | School ERP, exam analysis, pattern detection |
| **Post-launch v2** | UPSC / State PSC / SSC | Add syllabus mapping, mock test analysis, topic-wise readiness scoring |
| **Post-launch v3** | Government exams (banking, railways, etc.) | Add exam-specific pattern libraries and cutoff prediction |

## Tech Stack (All Google)

| Layer | Technology |
|---|---|
| AI/Vision | Google AI Studio — Gemini 2.0 Flash / Pro (Multimodal) |
| Backend | Python FastAPI on Cloud Run |
| Frontend | Next.js / React on Cloud Run |
| Database | Cloud SQL for PostgreSQL |
| File Storage | Google Cloud Storage |
| Auth | Firebase Authentication |
| Async Jobs | Cloud Tasks / Pub/Sub |
| Dev Platform | Google Antigravity |
