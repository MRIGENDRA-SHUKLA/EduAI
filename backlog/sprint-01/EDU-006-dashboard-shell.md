# EDU-006: Dashboard Shell (Layout, Nav, Role-Based Routing)

## User Story
**As a** logged-in user,  
**I want to** see a clean dashboard layout with navigation specific to my role,  
**so that** I can find what I need quickly.

## Acceptance Criteria
- [ ] Shared layout component with sidebar navigation + top header
- [ ] Admin sees: Dashboard, Schools, Classes, Users in sidebar
- [ ] Teacher sees: Dashboard, My Classes, Upload, Patterns in sidebar
- [ ] Parent sees: Dashboard, My Children in sidebar
- [ ] All role routes are protected — wrong role gets redirected
- [ ] Mobile-responsive sidebar (collapses to hamburger menu)
- [ ] User's name and role displayed in the header
- [ ] Logout button that clears Firebase session and redirects to login
- [ ] Empty state placeholder on each page ("No data yet" with an icon)
- [ ] Loading skeleton while data fetches

## Edge Cases
- User navigates to `/admin` but is a teacher? → Redirect to `/teacher`
- User's session expires while on dashboard? → Redirect to login

## Why + Decisions Made
Build the shell first so Sprint 2 stories just fill in the content areas. Using shadcn/ui for consistent, accessible components.

## Out of Scope
- Actual data display (that's Sprint 2+)
- Dark mode
- Notifications / alerts

---
**Priority:** P0  
**Sprint:** 1  
**Points:** 2  
**Spec Needed:** No (pure UI, no data model or multi-service changes)
