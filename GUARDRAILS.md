# EduAI — Master Guardrails

> **Owner:** Tech Lead / Architect  
> **Last Reviewed:** 2026-11-20  
> **Status:** Active

These guardrails apply to **every agent and every human** working on EduAI.

---

## 🔒 Sandbox & Access Rules

| Rule | Enforcement |
|---|---|
| Agents run in containers or branches only — **never on production** | CI rejects any deploy not from `main` via approved pipeline |
| No secrets in agent context — no API keys, no DB passwords, no tokens | Secret scan (gitleaks) in CI; secrets live only in GCP Secret Manager |
| Agents cannot approve their own PRs | Branch protection requires human approval |
| Agents cannot modify locked test files | CI check: `test-lock.sh` fails the build if locked files are changed |
| No direct database writes from agent-generated code without migration review | Human must approve every migration file before merge |

---

## 📏 Size & Scope Rules

| Rule | Threshold | Action if Exceeded |
|---|---|---|
| Spec length | ≤ half a page (~250 words) | Split the story |
| Build time per story | ≤ 2 days | Split the story |
| PR size | ≤ 400 lines changed | Split the PR |
| Agent build iterations | ≤ 5 per story | Agent stops, escalates to human |
| Token budget per story | Tracked per sprint, alert at 2× average | Review prompt efficiency in retro |

---

## 🧪 Test Integrity Rules

| Rule | Why |
|---|---|
| Tests are written from acceptance criteria **before** code | Prevents agents from writing tests that match bad code |
| Humans approve tests before the build starts | Ensures tests actually test the right thing |
| Approved tests are locked (file hash in CI) | Prevents agents from weakening tests to make code pass |
| Mutation testing runs in CI | Catches tests that pass everything and test nothing |
| AI features have eval sets with expected outputs | `evals/` directory; prevents prompt regression |
| UI components have visual snapshot tests | Catches unintended visual changes |

---

## 🔍 Review Rules

| Layer | What It Checks | Blocking? |
|---|---|---|
| **Automated gates** (CI) | Lint, types, security scan, secret scan, dependency audit, tests | Yes — merge blocked |
| **AI reviewer agent** | Spec compliance, coding rule compliance | Advisory — flags issues |
| **Human reviewer** | Spec intent, test quality, risky areas, architecture | Yes — merge blocked |

**Human reviewer focus areas (in order of priority):**
1. Does the code match the spec's intent?
2. Are the tests actually meaningful?
3. Any security or data privacy concerns?
4. Architecture/design issues?

---

## 🏗️ Architecture & Context Rules

| Rule | Why |
|---|---|
| All specs are **plain markdown in the repo**, not inside any vendor tool | Prevents lock-in; specs survive tool changes |
| Every context file has an **owner** and **last reviewed** date | Prevents stale context from misleading agents |
| Context files not reviewed in 2 sprints are flagged in retro | Forces regular maintenance |
| ADRs are written for every significant technical decision | "Why did we do X?" is always answerable |
| Code-area ownership rotates each sprint | Prevents "only one person knows" problem |

---

## 💰 Cost & Model Rules

| Task Type | Model Tier | Example |
|---|---|---|
| Boilerplate, formatting, simple CRUD | Lighter / cheaper model | Generate a REST endpoint from spec |
| Architecture, security review, hard bugs | Best available model | Design the RBAC system |
| Test generation | Mid-tier model | Turn acceptance criteria into pytest |

---

## 🚢 Ship Rules

| Rule | Why |
|---|---|
| All features merge behind **feature flags** | Safe rollback without redeploy |
| Deploy to staging first, demo to stakeholders | Catches issues before production |
| Rollback plan documented before every production deploy | Previous Cloud Run revision is always available |
| Spec sync happens **after merge**, with human confirmation | Prevents spec drift without locking in bugs |

---

## 🚫 What Agents Are NOT Allowed To Do

1. Deploy to production
2. Access or store secrets/credentials
3. Modify locked test files
4. Approve their own code
5. Make architecture decisions without an ADR
6. Skip the spec for stories that touch data, auth, AI, or multi-service boundaries
7. Exceed the iteration cap without human escalation
8. Install unverified or non-existent packages
