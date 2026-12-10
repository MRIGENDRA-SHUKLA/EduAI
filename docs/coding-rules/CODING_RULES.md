# EduAI — Coding Rules (Global)

> **Owner:** Tech Lead  
> **Last Reviewed:** 2026-11-20

These rules apply to **all code** in EduAI. See `backend-rules.md`, `frontend-rules.md`, and `ai-rules.md` for layer-specific rules.

---

## General

1. **No secrets in code.** API keys, DB passwords, and tokens go in GCP Secret Manager. Environment variables reference secret names, not values.
2. **No `print()` for debugging.** Use structured logging (`structlog` for Python, `console.error/warn` for TS with context).
3. **Every function that can fail must handle errors explicitly.** No bare `except:` in Python. No swallowed promises in TypeScript.
4. **No magic numbers or strings.** Use named constants or enums.
5. **All public functions and API endpoints must have docstrings/JSDoc.**
6. **No `any` type in TypeScript.** No `# type: ignore` in Python without a justifying comment.
7. **Imports are sorted and grouped** (stdlib → third-party → local).

## Naming Conventions

| Thing | Convention | Example |
|---|---|---|
| Python files/modules | snake_case | `student_service.py` |
| Python functions/vars | snake_case | `get_student_marks()` |
| Python classes | PascalCase | `StudentRecord` |
| TypeScript files | kebab-case | `student-card.tsx` |
| TypeScript components | PascalCase | `StudentCard` |
| TypeScript functions/vars | camelCase | `getStudentMarks()` |
| Database tables | snake_case, plural | `exam_results` |
| Database columns | snake_case | `marks_obtained` |
| API endpoints | kebab-case | `/api/v1/exam-results` |
| Environment variables | UPPER_SNAKE_CASE | `DATABASE_URL` |

## Git & PR Rules

1. **Branch naming:** `feature/<story-id>-short-desc`, `fix/<story-id>-short-desc`, `chore/<desc>`
2. **Commit messages:** `type(scope): short description` — e.g., `feat(upload): add GCS signed URL endpoint`
3. **PR size:** ≤ 400 lines. If bigger, split.
4. **PR description:** must include the story ID, what changed, and how to test.
5. **No force-pushes to `main`.**
6. **Squash merge** to main for a clean history.

## Dependency Rules

1. **No unverified packages.** Before adding a dependency, confirm it exists on the official registry and check its maintenance status.
2. **Pin exact versions** in `requirements.txt` and `package-lock.json`.
3. **Audit dependencies** with `pip-audit` / `npm audit` in CI.

## File Structure

```
src/
├── backend/           # FastAPI app
│   ├── api/           # Route handlers
│   ├── models/        # SQLAlchemy models
│   ├── schemas/       # Pydantic schemas
│   ├── services/      # Business logic
│   ├── core/          # Config, security, deps
│   └── tests/         # Backend tests
├── frontend/          # Next.js app
│   ├── app/           # App Router pages
│   ├── components/    # Reusable UI components
│   ├── lib/           # Utilities, API client
│   └── __tests__/     # Frontend tests
├── ai/                # AI analysis pipeline
│   ├── prompts/       # Versioned prompt templates
│   ├── analysis/      # Gemini integration code
│   └── tests/         # AI pipeline tests
└── shared/            # Shared types/constants
```
