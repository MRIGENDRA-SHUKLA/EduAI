# EDU-003: Database Schema + Migrations

## User Story
**As a** developer,  
**I want** the full database schema created with migrations,  
**so that** all services can store and query student, exam, and analysis data.

## Acceptance Criteria
- [ ] SQLAlchemy models for all core tables: `schools`, `users`, `classes`, `students`, `exams`, `exam_results`, `uploaded_documents`, `ai_analysis_results`
- [ ] Alembic migration that creates all tables from scratch
- [ ] `alembic upgrade head` works on a clean database
- [ ] `alembic downgrade -1` rolls back cleanly
- [ ] UUID primary keys on all tables
- [ ] `school_id` foreign key on all tenant-scoped tables
- [ ] Proper indexes on lookup columns (see `data-model.md`)
- [ ] `created_at` and `updated_at` timestamps on all tables
- [ ] `deleted_at` column on `students` table (soft delete)
- [ ] Seed script that creates one test school, one admin, one teacher, one parent, one class, and 5 students

## Edge Cases
- Running migrations twice? → Alembic tracks state, no duplicate creates
- Empty database? → Seed script bootstraps test data

## Why + Decisions Made
All tables are created upfront so backend, frontend, and AI services can develop in parallel against the same schema. Seed data enables immediate testing.

## Out of Scope
- Row-Level Security (RLS) policies (we enforce at API layer first)
- Production database provisioning (Cloud SQL setup is separate)

---
**Priority:** P0  
**Sprint:** 1  
**Points:** 3
