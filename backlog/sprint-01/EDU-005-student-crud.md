# EDU-005: Student CRUD API + Parent Linking

## User Story
**As a** teacher or admin,  
**I want to** add students to a class and link their parents,  
**so that** parents can see their child's data on their dashboard.

## Acceptance Criteria
- [ ] `POST /api/v1/students` — create a student in a class (admin or teacher of that class)
- [ ] `GET /api/v1/students` — list students in a class (filtered by class_id)
- [ ] `GET /api/v1/students/:id` — get student detail (includes linked parent info)
- [ ] `PUT /api/v1/students/:id` — update student info
- [ ] `DELETE /api/v1/students/:id` — soft delete (sets `deleted_at`, does not remove record)
- [ ] `POST /api/v1/students/:id/link-parent` — link a parent user to a student
- [ ] Parent can only see students linked to them via `GET /api/v1/parents/my-children`
- [ ] Teacher can only see students in their assigned classes
- [ ] All responses use Pydantic schemas
- [ ] Student list supports pagination (limit/offset)

## Edge Cases
- Link a parent who doesn't exist? → Return 404
- Link two parents to one student? → Allowed (mother + father)
- Student with no parent linked? → Allowed, parent_id is nullable
- Soft-deleted student appears in list? → No, filtered out by default

## Why + Decisions Made
Parent-student linking is critical — it powers the parent dashboard. We use a simple FK (`parent_id` on students table) for MVP; a many-to-many table is overkill until we need it.

## Out of Scope
- Bulk student import (CSV upload)
- Student profile photos
- Multiple schools per student

---
**Priority:** P0  
**Sprint:** 1  
**Points:** 2
