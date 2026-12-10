# Ship Checklist

> Run before every deployment to staging or production.

---

## Pre-Deploy

- [ ] All CI gates pass (lint, types, security scan, secret scan, tests).
- [ ] PR is merged to `main` via squash merge.
- [ ] Feature is behind a **feature flag** (if user-facing).
- [ ] Database migrations run on staging without errors.
- [ ] No `TODO` or `FIXME` comments related to this feature.

## Staging Deploy

- [ ] Deployed to staging Cloud Run revision.
- [ ] Smoke test: core flows work (login → dashboard → upload → view).
- [ ] AI analysis returns valid structured JSON for test inputs.
- [ ] No new errors in Cloud Logging.
- [ ] Performance: API response < 2s, page load < 3s.

## Sprint Demo

- [ ] Demo scheduled with stakeholders.
- [ ] Demo uses **staging**, not dev.
- [ ] Feedback captured and logged as new stories if needed.
- [ ] Stakeholder sign-off for production promotion.

## Production Deploy

- [ ] Rollback plan documented (previous Cloud Run revision ID noted).
- [ ] Feature flag is **OFF** initially in production.
- [ ] Deploy during low-traffic window.
- [ ] Monitor Cloud Logging and Error Reporting for 30 minutes post-deploy.
- [ ] Gradually enable feature flag for a subset of users.
- [ ] Full rollout after 24h with no issues.

## Post-Deploy

- [ ] Spec sync completed (Step 6 of PROCESS.md).
- [ ] Release notes updated.
