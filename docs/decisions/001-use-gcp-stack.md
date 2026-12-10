# ADR-001: Use GCP as the Primary Cloud Platform

**Status:** Accepted  
**Date:** 2026-11-20  
**Author:** Yash  
**Reviewers:** —

## Context

EduAI needs a cloud platform for hosting, storage, database, auth, and AI. The team is already using Google AI Studio (Gemini), Antigravity, and has familiarity with GCP. The target market is UAE/MENA schools, and GCP has a Middle East region (me-central1 in Doha, me-central2 in Dammam).

## Decision

Use **Google Cloud Platform (GCP)** as the primary cloud provider for all infrastructure:
- **Cloud Run** for compute (backend + frontend hosting)
- **Cloud SQL for PostgreSQL** for the database
- **Google Cloud Storage (GCS)** for file storage
- **Firebase Authentication** for user auth
- **Google AI Studio / Gemini API** for AI analysis
- **Cloud Tasks / Pub/Sub** for async processing
- **GCP Secret Manager** for secrets

## Alternatives Considered

| Option | Pros | Cons |
|---|---|---|
| **AWS** | Largest market share, most services | No existing team familiarity, separate AI SDK needed |
| **GCP (chosen)** | Team already uses AI Studio/Gemini/Antigravity, ME regions, tight Gemini integration | Smaller market share than AWS |
| **Azure** | Good enterprise/education presence | No existing team familiarity, more complex pricing |
| **Multi-cloud** | Avoid lock-in | Complexity, cost, slower development |

## Consequences

**Positive:**
- Unified ecosystem — Gemini API, Cloud Run, GCS all work together natively.
- Faster development — team is already familiar with the tools.
- ME region availability for data residency compliance.
- Cloud Run's auto-scaling and pay-per-request model keeps MVP costs low.

**Negative / Trade-offs:**
- Vendor lock-in to GCP (mitigated by using standard PostgreSQL, containerized apps, and plain markdown specs).
- If Gemini API pricing changes, we're affected (mitigated by keeping prompts model-agnostic where possible).

## Follow-up Actions

- [x] Document the GCP tech stack in `docs/architecture/tech-stack.md`.
- [ ] Set up GCP project and enable required APIs.
- [ ] Configure Cloud SQL instance in ME region.
- [ ] Set up Firebase project for authentication.
