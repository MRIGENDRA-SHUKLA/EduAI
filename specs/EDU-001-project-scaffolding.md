# Spec: EDU-001 — Project Scaffolding

### What
Monorepo with backend (FastAPI), frontend (Next.js), AI service, Docker Compose, and CI.

### Structure
```
EduAI/
├── src/
│   ├── backend/                 # FastAPI
│   │   ├── app/
│   │   │   ├── main.py          # FastAPI app + health check
│   │   │   ├── api/             # Route handlers
│   │   │   │   └── v1/
│   │   │   ├── models/          # SQLAlchemy models
│   │   │   ├── schemas/         # Pydantic schemas
│   │   │   ├── services/        # Business logic
│   │   │   ├── core/            # Config, deps, security
│   │   │   └── db.py            # Database session
│   │   ├── alembic/             # Migrations
│   │   ├── tests/
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   ├── frontend/                # Next.js
│   │   ├── app/                 # App Router
│   │   ├── components/
│   │   ├── lib/
│   │   ├── package.json
│   │   └── Dockerfile
│   └── ai/                      # AI pipeline
│       ├── prompts/             # Versioned prompt files
│       ├── analysis/            # Gemini integration
│       └── tests/
├── docker-compose.yml           # Backend + Frontend + Postgres
├── .github/workflows/ci.yml     # Lint + type check + test
├── Makefile
├── .env.example
└── .gitignore
```

### Docker Compose Services
| Service | Image | Port | Depends On |
|---|---|---|---|
| `backend` | `python:3.12-slim` | 8000 | `db` |
| `frontend` | `node:20-alpine` | 3000 | `backend` |
| `db` | `postgres:16-alpine` | 5432 | — |

### Decisions
| Decision | Chosen | Why |
|---|---|---|
| Monorepo vs multi-repo | Monorepo | Buildathon speed, one PR = full feature |
| Backend port | 8000 | FastAPI default |
| Frontend port | 3000 | Next.js default |
| DB port | 5432 | Postgres default |

### Out of Scope
Cloud Run config, production Docker optimization, SSL.

---
**Author:** Yash  
**Date:** 2026-11-20
