# Spec: EDU-002 — Firebase Auth + JWT Middleware + RBAC

### What
Firebase Authentication with email/password, backend JWT verification, and role-based access control.

### Auth Flow
```
Browser → Firebase Auth SDK → gets ID token (JWT)
   ↓
Every API request: Authorization: Bearer <firebase_id_token>
   ↓
Backend middleware: verify_firebase_token() → decodes JWT → gets firebase_uid
   ↓
Lookup user in Cloud SQL by firebase_uid → get role + school_id
   ↓
require_role("teacher") dependency → 403 if wrong role
```

### API Changes
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/api/v1/auth/register` | `{ email, password, full_name, role }` | `{ user_id, role }` | admin only |
| GET | `/api/v1/auth/me` | — | `{ user_id, email, full_name, role, school_id }` | any authenticated |

### Data Model
Uses the `users` table from `data-model.md`:
- `firebase_uid` (unique) — links to Firebase
- `role` (enum: admin, teacher, parent)
- `school_id` (FK)

### Frontend Pages
| Page | Route | Access |
|---|---|---|
| Login | `/login` | Public |
| Admin Dashboard | `/admin` | admin only |
| Teacher Dashboard | `/teacher` | teacher only |
| Parent Dashboard | `/parent` | parent only |

### Decisions
| Decision | Chosen | Why |
|---|---|---|
| Auth provider | Firebase Auth | Free tier is generous, handles password hashing, token refresh |
| Role storage | Cloud SQL `users` table | Queryable with SQL, not buried in Firebase custom claims |
| Token verification | Firebase Admin SDK (Python) | Official, well-maintained |

### Out of Scope
Google SSO, MFA, password reset UI (Firebase default page is fine for now).

---
**Author:** Yash  
**Date:** 2026-11-20
