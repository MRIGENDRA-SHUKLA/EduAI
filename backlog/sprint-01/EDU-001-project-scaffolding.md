# EDU-001: Project Scaffolding

## User Story
**As a** developer,  
**I want** a monorepo with backend, frontend, and AI service scaffolded with Docker and CI,  
**so that** every team member can run the full stack locally and deploy to Cloud Run.

## Acceptance Criteria
- [ ] Monorepo with `src/backend/`, `src/frontend/`, `src/ai/` directories
- [ ] Backend: FastAPI app with health check endpoint (`GET /api/v1/health` → `{"status": "ok"}`)
- [ ] Frontend: Next.js 14 app with App Router, Tailwind CSS, shadcn/ui installed
- [ ] Docker Compose: runs backend + frontend + local PostgreSQL with one command
- [ ] `Dockerfile` for backend (Python 3.12) and frontend (Node 20)
- [ ] `.env.example` with all required env vars documented
- [ ] `Makefile` or scripts: `make dev`, `make test`, `make build`
- [ ] GitHub Actions CI: lint + type check + test on every PR
- [ ] `.gitignore` covers Python, Node, and IDE files

## Edge Cases
- What if someone has a different Python/Node version? → Docker handles it.
- What if ports conflict? → Document default ports in README, make them configurable.

## Why + Decisions Made
Monorepo keeps everything in one place for a buildathon (no cross-repo coordination overhead). Docker Compose ensures "it works on my machine" is never a problem.

## Out of Scope
- Cloud Run deployment config (separate story)
- Production CI/CD pipeline (we do local/staging first)

---
**Priority:** P0  
**Sprint:** 1  
**Points:** 3
