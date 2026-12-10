# EduAI Backlog — Google Buildathon

> **Owner:** Yash (PM)  
> **Last Reviewed:** 2026-11-20

---

## Epic Map

| Epic | Pillar | Description | Priority |
|---|---|---|---|
| **E1: Project Scaffolding** | Foundation | Monorepo setup, Docker, CI pipeline, Cloud Run config | P0 |
| **E2: Auth & RBAC** | Pillar 1 | Firebase login, roles (admin/teacher/parent), JWT middleware | P0 |
| **E3: School, Class & Student CRUD** | Pillar 1 | Admin creates schools, classes, enrolls students, links parents | P0 |
| **E4: Marks Entry** | Pillar 1 | Teachers enter marks per exam per student per subject | P0 |
| **E5: Document Upload** | Pillar 1 | Upload student exam PDFs/images to GCS, track in DB | P0 |
| **E6: AI Pattern Recognition** | Pillar 2 | Gemini reads uploaded exam sheets, detects mistake patterns, returns structured JSON | P0 |
| **E7: Teacher Dashboard** | Pillar 3 | View class roster, marks, uploaded docs, AI patterns per student, class-level error heatmap | P0 |
| **E8: Parent Dashboard** | Pillar 3 | View child's marks, progress trends, mistake patterns, action recommendations | P0 |
| **E9: Admin Dashboard** | Pillar 1 | Manage school, users, classes, system overview | P1 |
| **E10: Cross-Class Continuity** | Pillar 4 | Student diagnostic history visible across years, teacher handoff summaries | P1 |
| **E11: Subject Counseling** | Pillar 5 | Strength/weakness profile, stream recommendation, exam readiness | P1 |

---

## Sprint Plan (Buildathon Timeline)

| Sprint | Days | Epics | Goal | Demo |
|---|---|---|---|---|
| **Sprint 1** | 1–3 | E1, E2, E3 | Project runs, auth works, students/classes exist in DB | Login → see empty dashboard |
| **Sprint 2** | 4–6 | E4, E5, E7 | Marks entry, PDF upload, teacher dashboard shows data | Teacher uploads exam → sees marks |
| **Sprint 3** | 7–9 | E6, E8 | AI analyzes uploads, parent dashboard live | Upload exam → see AI patterns on dashboard |
| **Sprint 4** | 10–12 | E9, E10, E11 | Admin panel, cross-class history, subject counseling | Full flow: upload → patterns → counseling |

---

## Sprint 1 Stories

| ID | Story | Spec Needed? | Points |
|---|---|---|---|
| EDU-001 | Project scaffolding (monorepo, Docker, CI) | Yes (multi-service) | 3 |
| EDU-002 | Firebase auth + JWT middleware + RBAC | Yes (auth) | 3 |
| EDU-003 | Database schema + migrations (all core tables) | Yes (data model) | 3 |
| EDU-004 | School & Class CRUD API | Yes (data + API) | 2 |
| EDU-005 | Student CRUD API + parent linking | Yes (data + API) | 2 |
| EDU-006 | Dashboard shell (layout, nav, role-based routing) | No (UI only) | 2 |

## Sprint 2 Stories

| ID | Story | Spec Needed? | Points |
|---|---|---|---|
| EDU-007 | Marks entry API (teacher enters marks per student per exam) | Yes (data model) | 2 |
| EDU-008 | Document upload flow (frontend drag-drop + GCS signed URLs + backend tracking) | Yes (multi-service) | 3 |
| EDU-009 | Teacher dashboard — class roster + marks table | No (UI) | 2 |
| EDU-010 | Teacher dashboard — uploaded documents viewer (PDF/image) | No (UI) | 2 |

## Sprint 3 Stories

| ID | Story | Spec Needed? | Points |
|---|---|---|---|
| EDU-011 | AI analysis pipeline (Gemini reads exam sheet → structured JSON → DB) | Yes (AI + data) | 5 |
| EDU-012 | Teacher dashboard — pattern display (per student error timeline, class heatmap) | Yes (multi-service) | 3 |
| EDU-013 | Parent dashboard — child's marks + progress chart + patterns | No (UI) | 3 |

## Sprint 4 Stories

| ID | Story | Spec Needed? | Points |
|---|---|---|---|
| EDU-014 | Admin dashboard (school settings, user mgmt, system stats) | No (UI + CRUD) | 3 |
| EDU-015 | Cross-class continuity (student history API, teacher handoff summary) | Yes (data + AI) | 3 |
| EDU-016 | Subject counseling (strength/weakness profile, stream recommendation) | Yes (AI) | 3 |
| EDU-017 | Demo polish, seed data, buildathon submission prep | No | 2 |
