# Human Review Checklist

> For the human reviewer on every PR. Focus on what automation can't catch.

---

## Before You Start

- [ ] Read the story and spec (linked in PR description).
- [ ] Check that the PR is ≤ 400 lines. If bigger, ask for a split.

## Spec Compliance

- [ ] Does the code match the **spec's intent**, not just the letter?
- [ ] Are all acceptance criteria covered?
- [ ] Are edge cases handled?
- [ ] Is anything implemented that's listed as **out of scope**? (Flag it.)

## Test Quality

- [ ] Are the locked tests actually meaningful? (Not just `assert True`.)
- [ ] Do tests cover the edge cases from the spec?
- [ ] For AI features: are eval cases in `evals/` updated?
- [ ] For UI: are visual snapshot tests added for new views?

## Security & Privacy (Priority Check)

- [ ] No secrets, API keys, or credentials in the code.
- [ ] No student PII logged or exposed in error messages.
- [ ] Auth and role checks enforced on new/changed endpoints.
- [ ] File uploads validated (type, size, sanitized filename).
- [ ] SQL queries parameterized (no string concatenation).
- [ ] Dependencies are real, verified packages (not typosquats).

## Architecture

- [ ] Does this change respect service boundaries?
- [ ] Any new dependency added? Is it justified and pinned?
- [ ] Database migration included if data model changed?
- [ ] Feature flag in place for new user-facing features?

## Knowledge Transfer

- [ ] PR author (human) wrote the "In My Own Words" section.
- [ ] The change is understandable to someone who didn't write it.

## Verdict

- [ ] ✅ **Approve** — ready to merge.
- [ ] 🔄 **Request changes** — with specific feedback.
- [ ] ❌ **Block** — fundamental issue, needs redesign or spec update.
