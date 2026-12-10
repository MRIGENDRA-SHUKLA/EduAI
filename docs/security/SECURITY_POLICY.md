# EduAI — Security Policy

> **Owner:** Security Reviewer / Architect  
> **Last Reviewed:** 2026-11-20

## Core Principles

1. **Student data is sacred.** Every design decision defaults to maximum protection of student PII.
2. **Least privilege.** Every user, service, and agent gets the minimum access they need.
3. **Defense in depth.** No single layer is trusted to be the only protection.

## Authentication

- Firebase Authentication for all users (email/password + Google SSO).
- JWT tokens verified on every backend request via Firebase Admin SDK.
- Tokens expire after 1 hour. Refresh tokens handled by Firebase client SDK.
- No custom auth. No storing passwords ourselves.

## Authorization (RBAC)

| Role | Can Access |
|---|---|
| **Admin** | All data within their `school_id` |
| **Teacher** | Students and exams in their assigned classes |
| **Parent** | Only their linked children's data |

- Enforced at the **API layer** (FastAPI dependencies) AND the **database layer** (school_id scoping).
- Every endpoint that returns student data must check the caller's role and scope.

## Data Privacy

- Student names, grades, and exam results are **PII**.
- PII is **never logged** in plaintext. Use student IDs in logs.
- PII is **never sent in Gemini system prompts**. Student data goes in user messages only.
- All data at rest is encrypted (Cloud SQL default encryption, GCS default encryption).
- All data in transit is encrypted (HTTPS, TLS 1.3).
- Data residency: prefer GCP regions in UAE/Middle East.

## File Upload Security

- Uploads go direct-to-GCS via **signed URLs** (expire after 15 minutes).
- File type validation: PDF, JPG, PNG only.
- File size limit: 20 MB.
- Filenames are sanitized and replaced with UUID-based paths.
- GCS bucket is **private** — no public access.
- Files are only accessible via time-limited signed download URLs.

## Secrets Management

- All secrets (API keys, DB credentials, service account keys) live in **GCP Secret Manager**.
- Secrets are mounted as environment variables in Cloud Run at deploy time.
- **Never** in code, config files, or environment variable files committed to git.
- `gitleaks` runs in CI to catch accidental commits.

## Dependency Security

- All dependencies are pinned to exact versions.
- `pip-audit` and `npm audit` run in CI.
- New dependencies must be verified by the Security Reviewer before merge.

## Infrastructure Security

- Cloud SQL is **not exposed** to the public internet (private IP or Cloud SQL Auth Proxy).
- Cloud Run services require **authentication** (unless intentionally public, e.g., the frontend).
- No SSH access to production. Debugging via Cloud Logging only.
- Infrastructure changes via Terraform/IaC only — no manual console changes in production.

## Incident Response

1. If a secret is accidentally committed: rotate immediately, run `gitleaks` on the full history.
2. If unauthorized access is suspected: revoke the user's Firebase token, audit Cloud Logging.
3. If a data breach is suspected: notify the school administrator immediately, assess scope, follow UAE Data Protection Law notification requirements.

## Compliance Targets

| Regulation | Applies To | Key Requirement |
|---|---|---|
| **UAE Federal Decree-Law No. 45/2021** | All student data in UAE | Data residency, consent, breach notification |
| **COPPA** | Children under 13 | Parental consent for data collection |
| **FERPA** | Education records (if US schools) | Parent access rights, data security |
