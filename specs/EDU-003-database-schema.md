# Spec: EDU-003 — Database Schema + Migrations

### What
Full PostgreSQL schema with SQLAlchemy models, Alembic migrations, and seed data.

### Tables (8 core tables)
All tables defined in `docs/architecture/data-model.md`. Key additions for this spec:

- All PKs are UUID (using `uuid_generate_v4()`)
- All tables have `created_at TIMESTAMPTZ DEFAULT NOW()`
- All tables have `updated_at TIMESTAMPTZ` (auto-updated via SQLAlchemy event)
- `students` has `deleted_at TIMESTAMPTZ` (nullable, for soft delete)

### Migration Plan
Single initial migration: `001_initial_schema.py`
- Creates all 8 tables + indexes + enums in one migration
- Reversible: `downgrade` drops all tables

### Seed Script: `seed.py`
Creates:
- 1 school: "Demo International School"
- 1 admin: admin@demo.school
- 2 teachers: teacher1@demo.school, teacher2@demo.school
- 2 parents: parent1@demo.school, parent2@demo.school
- 2 classes: "Class 9-A" (teacher1), "Class 9-B" (teacher2)
- 5 students per class (10 total), linked to parents
- 2 exams: "UT-3 Math", "UT-3 English" for Class 9-A

### Decisions
| Decision | Chosen | Why |
|---|---|---|
| UUID vs serial PK | UUID | No ID guessing, safe for multi-tenant |
| One migration vs per-table | One initial migration | Buildathon speed; we refactor later |
| Seed in migration vs script | Separate `seed.py` | Seed is optional, migration is mandatory |

### Out of Scope
Row-Level Security, production DB provisioning, connection pooling config.

---
**Author:** Yash  
**Date:** 2026-11-20
