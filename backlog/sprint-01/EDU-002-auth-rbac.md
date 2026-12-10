# EDU-002: Firebase Auth + JWT Middleware + RBAC

## User Story
**As a** user (admin, teacher, or parent),  
**I want to** log in with email/password and be routed to my role-specific dashboard,  
**so that** I only see what I'm allowed to see.

## Acceptance Criteria
- [ ] Firebase Auth project configured (email/password provider enabled)
- [ ] Frontend: login page with email + password form
- [ ] Frontend: after login, redirects to `/admin`, `/teacher`, or `/parent` based on role
- [ ] Frontend: unauthenticated users are redirected to `/login`
- [ ] Backend: `verify_firebase_token` dependency that validates JWT on every protected endpoint
- [ ] Backend: `require_role("admin")` / `require_role("teacher")` / `require_role("parent")` dependencies
- [ ] Backend: returns 401 for invalid/expired tokens, 403 for wrong role
- [ ] User's role is stored in Cloud SQL `users` table (not just Firebase custom claims)
- [ ] Admin can create teacher and parent accounts via API

## Edge Cases
- Expired token? → 401, frontend redirects to login
- User with no role in DB? → 403, show "Contact your administrator"
- Same email, two schools? → Not supported in MVP (one school per user)

## Why + Decisions Made
Firebase handles password hashing, token refresh, and security. We store roles in our DB (not just Firebase claims) so we can query users with standard SQL joins.

## Out of Scope
- Google SSO login (future enhancement)
- Password reset flow (Firebase handles it, we just need a "forgot password" link)
- Multi-school users

---
**Priority:** P0  
**Sprint:** 1  
**Points:** 3
