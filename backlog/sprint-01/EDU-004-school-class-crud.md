# EDU-004: School & Class CRUD API

## User Story
**As an** admin,  
**I want to** create and manage schools and classes,  
**so that** teachers and students can be organized properly.

## Acceptance Criteria
- [ ] `POST /api/v1/schools` — create a school (admin only)
- [ ] `GET /api/v1/schools/:id` — get school details (admin of that school)
- [ ] `PUT /api/v1/schools/:id` — update school info (admin only)
- [ ] `POST /api/v1/classes` — create a class within a school (admin only)
- [ ] `GET /api/v1/classes` — list classes in a school (admin + teachers of that school)
- [ ] `GET /api/v1/classes/:id` — get class details with student count
- [ ] `PUT /api/v1/classes/:id` — update class (name, grade, teacher assignment)
- [ ] `DELETE /api/v1/classes/:id` — soft delete a class (admin only)
- [ ] All endpoints enforce `school_id` scoping (no cross-tenant access)
- [ ] All endpoints require authentication + role check
- [ ] Pydantic request/response schemas for every endpoint

## Edge Cases
- Create duplicate class name in same school? → Return 409 Conflict
- Delete class with students? → Return 400 "Reassign students first"
- Teacher tries to create a class? → Return 403 Forbidden

## Why + Decisions Made
Schools and classes are the structural foundation. Everything else (students, exams, marks) is scoped to a class within a school.

## Out of Scope
- Bulk class creation (CSV import)
- Academic year management (just a text field for now)

---
**Priority:** P0  
**Sprint:** 1  
**Points:** 2
