# Spec: EDU-004 — School & Class CRUD API

### What
RESTful CRUD endpoints for schools and classes, admin-only, scoped by school_id.

### API
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/api/v1/schools` | `{ name, city, curriculum }` | `{ id, name, city, curriculum }` | admin |
| GET | `/api/v1/schools/{id}` | — | School detail | admin (own school) |
| PUT | `/api/v1/schools/{id}` | `{ name?, city?, curriculum? }` | Updated school | admin |
| POST | `/api/v1/classes` | `{ name, grade, academic_year, teacher_id? }` | `{ id, name, grade, ... }` | admin |
| GET | `/api/v1/classes` | query: `?school_id=` | List of classes | admin, teacher |
| GET | `/api/v1/classes/{id}` | — | Class detail + student_count | admin, teacher |
| PUT | `/api/v1/classes/{id}` | `{ name?, grade?, teacher_id? }` | Updated class | admin |

### Validation
- `curriculum` enum: `british`, `cbse`, `icse`, `moe`, `us`, `other`
- `grade` integer: 1–12
- `name` max 100 chars
- Duplicate class name in same school + grade → 409

### Decisions
| Decision | Chosen | Why |
|---|---|---|
| Soft delete for classes | Yes | Never lose historical data |
| Teacher sees all classes | No, only assigned | Privacy + clean UI |

### Out of Scope
Bulk import, academic year auto-rotation.

---
**Author:** Yash  
**Date:** 2026-11-20
