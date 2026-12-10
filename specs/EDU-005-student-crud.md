# Spec: EDU-005 — Student CRUD API + Parent Linking

### What
CRUD endpoints for students within a class, plus parent-student linking.

### API
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/api/v1/students` | `{ full_name, roll_number, class_id }` | Student object | admin, teacher (own class) |
| GET | `/api/v1/students` | query: `?class_id=&limit=&offset=` | Paginated student list | admin, teacher (own class) |
| GET | `/api/v1/students/{id}` | — | Student detail + parent info | admin, teacher, parent (own child) |
| PUT | `/api/v1/students/{id}` | `{ full_name?, roll_number?, class_id? }` | Updated student | admin, teacher |
| DELETE | `/api/v1/students/{id}` | — | `204` (soft delete) | admin |
| POST | `/api/v1/students/{id}/link-parent` | `{ parent_user_id }` | `{ student_id, parent_id }` | admin |
| GET | `/api/v1/parents/my-children` | — | List of linked students | parent |

### Validation
- `roll_number` unique within a class
- `class_id` must belong to the user's school
- `parent_user_id` must be a user with role `parent` in the same school
- Soft-deleted students excluded from list by default

### Pagination
- Default `limit=50`, max `limit=100`
- Response includes `total`, `limit`, `offset`

### Decisions
| Decision | Chosen | Why |
|---|---|---|
| Parent FK on students table | Simple FK (parent_id) | Good enough for MVP; most students have one primary contact |
| Multiple parents per student | Allow via separate link calls | Support mother + father |

### Out of Scope
Student photos, bulk CSV import, class transfers.

---
**Author:** Yash  
**Date:** 2026-11-20
