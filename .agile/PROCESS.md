# EduAI — Agile + SDD Development Process

> **Owner:** Product Manager / Tech Lead  
> **Last Reviewed:** 2026-11-20  
> **Status:** Active

## The Flow

```
Backlog → Mini-spec → Approved Tests → Agent Build (Capped Loop)
  → Gates → AI Review → Human Review → Flagged Release
  → Spec Sync → Retro
```

---

## Step 0 — One-Time Setup (Done)

| What | Where | Why |
|---|---|---|
| Architecture overview | `docs/architecture/ARCHITECTURE.md` | Shared context for all agents and humans |
| Coding rules | `docs/coding-rules/` | Prevents style drift and bad patterns |
| Decision log (ADRs) | `docs/decisions/` | "Why did we do X?" is always answered |
| Agent skill files | `.skills/` | Each agent role has bounded responsibilities |
| Sandbox policy | `GUARDRAILS.md` | Agents never touch prod or secrets |

**Key Rule:** Every context file has an **owner** and a **last reviewed** date in its frontmatter. If it hasn't been reviewed in 2 sprints, it's flagged in retro.

---

## Step 1 — Backlog & Mini-Spec

1. PM writes stories using `.agile/templates/story-template.md`.
2. Run the **Spec-Needed Checklist** (`.agile/checklists/spec-needed-checklist.md`):
   - Touches data models? → Spec required.
   - Touches auth/RBAC? → Spec required.
   - Touches AI logic/prompts? → Spec required.
   - Crosses more than one service? → Spec required.
   - Pure UI tweak, no data change? → Spec optional.
3. If spec is needed, fill `.agile/templates/mini-spec-template.md`.

### Size Guardrails
- Spec ≤ half a page.
- Build time ≤ 1–2 days.
- If either is exceeded → **split the story**.

---

## Step 2 — Tests First (Protected)

1. QA Agent reads the acceptance criteria from the spec.
2. QA Agent generates test stubs (unit, integration, e2e as needed).
3. **Human approves the tests** before any build starts.
4. Approved test files are **locked** — CI fails if the dev agent modifies them.
5. Additional test types:
   - **Mutation testing** to catch weak assertions.
   - **Eval sets** for AI features (sample inputs + expected outputs in `evals/`).
   - **Visual snapshots** for UI components.

---

## Step 3 — Agent Build (Capped Loop)

1. Dev agent receives: spec + approved tests + coding rules + architecture context.
2. Agent loops: code → run tests → fix → repeat.
3. **Hard caps:**
   - Max **5 iterations** per story.
   - Max **token budget** per story (tracked in sprint metrics).
   - If cap is hit → agent **stops and escalates to a human**.
4. **PR size:** ≤ 400 lines changed. If bigger → split.
5. **Model tiering:**
   - Simple tasks (formatting, boilerplate, small fixes) → lighter/cheaper model.
   - Architecture decisions, hard bugs, security → best available model.

---

## Step 4 — Layered Review

### Layer 1: Automated Gates (CI)
- [ ] Lint passes (Ruff/ESLint)
- [ ] Type checks pass (mypy/tsc)
- [ ] Security scan (Bandit/Snyk)
- [ ] Secret scan (gitleaks/trufflehog)
- [ ] Dependency audit — confirm every package exists and is safe
- [ ] All locked tests pass
- [ ] Coverage threshold met

### Layer 2: AI Reviewer Agent
- Checks code against the mini-spec.
- Checks code against coding rules.
- Flags deviations, doesn't auto-fix.

### Layer 3: Human Review
- Focused on: **spec compliance, test quality, risky areas**.
- Not reviewing every line — the gates and AI reviewer handled that.
- Uses `.agile/checklists/review-checklist.md`.

---

## Step 5 — Ship & Demo

1. Merge behind a **feature flag** (environment variable or config toggle).
2. Deploy to **staging on Cloud Run** first.
3. **Rollback plan:** previous Cloud Run revision is always one click away.
4. **Sprint demo:** show the working feature to real users or stakeholders, collect feedback.
5. Promote to production only after demo approval.

---

## Step 6 — Spec Sync After Merge

1. An agent generates a spec-update draft from the code diff.
2. A human reviews the draft and confirms the behaviour change was **intended**.
3. Only then is the spec/architecture doc updated.
4. This prevents spec drift **without locking in bugs as features**.

---

## Step 7 — Retro (Each Sprint)

1. **Update skill files and rules** based on agent mistakes in this sprint.
2. **Track metrics** (`.agile/metrics/sprint-metrics-template.md`):
   - Bugs escaped to production
   - Average review time per PR
   - Tokens consumed per story
   - Tests that had to be rewritten
3. **Knowledge preservation:**
   - PR author (human) explains the change in their own words in the PR description.
   - Code-area ownership **rotates** each sprint so no one becomes a single point of failure.
4. Review all context files — flag any not reviewed in 2 sprints.
