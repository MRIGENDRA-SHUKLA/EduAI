# Spec-Needed Checklist

> Run this checklist for every new story. If **any** box is checked, a [mini-spec](../templates/mini-spec-template.md) is **required** before the build starts.

---

## Does this story:

- [ ] **Touch data models?** (new table, new column, changed constraint, migration)
- [ ] **Touch auth or RBAC?** (login, roles, permissions, token handling)
- [ ] **Touch payments or billing?** (not in MVP, but keep the guardrail)
- [ ] **Touch AI logic?** (new prompt, changed prompt schema, new eval cases)
- [ ] **Cross more than one service boundary?** (e.g., backend + AI pipeline, frontend + upload service)
- [ ] **Change an API contract?** (new endpoint, changed request/response shape)
- [ ] **Affect data privacy or student PII?** (new data stored, changed access patterns)

## If NONE of the above are checked:

This is a simple/self-contained change (pure UI tweak, copy change, style fix). A spec is **optional** — the story template with acceptance criteria is sufficient.

## Reminders:

- Spec must be **≤ half a page** (~250 words). If longer, split the story.
- Spec must be reviewed by at least one other person before build starts.
- Spec lives in `specs/` as plain markdown (not in any vendor tool).
