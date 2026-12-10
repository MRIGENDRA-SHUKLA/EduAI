# Story Template

> Copy this template for each new story in `backlog/sprint-XX/`.

---

## Story ID: `EDU-XXX`

## User Story

**As a** [admin / teacher / parent / student],  
**I want to** [action],  
**so that** [benefit].

## Acceptance Criteria

- [ ] Given [context], when [action], then [result].
- [ ] Given [context], when [action], then [result].
- [ ] Given [context], when [action], then [result].

## Edge Cases

- What happens when [edge case 1]?
- What happens when [edge case 2]?

## Why + Decisions Made

> Brief explanation of *why* this story exists and any decisions already made.
> Example: "We chose GCS signed URLs over streaming through the backend because it avoids a 20 MB payload bottleneck on Cloud Run."

## Out of Scope

- Explicitly list what this story does **not** cover.

## Spec Required?

Run the [spec-needed checklist](../../.agile/checklists/spec-needed-checklist.md):
- [ ] Touches data models?
- [ ] Touches auth/RBAC?
- [ ] Touches AI logic/prompts?
- [ ] Crosses more than one service?

If any box is checked → create a [mini-spec](./mini-spec-template.md).

## Size Check

- [ ] Spec ≤ half a page?
- [ ] Build time ≤ 2 days?
- [ ] If either exceeds → **split this story**.

---

**Assigned to:** [agent/person]  
**Sprint:** XX  
**Priority:** [P0/P1/P2]  
**Story points:** X
