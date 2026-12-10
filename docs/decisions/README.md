# Architecture Decision Records (ADRs)

> **Owner:** Architect  
> **Last Reviewed:** 2026-11-20

This directory contains all significant technical decisions for EduAI. Each decision is documented as an ADR (Architecture Decision Record).

## Index

| ADR | Title | Status | Date |
|---|---|---|---|
| [001](001-use-gcp-stack.md) | Use GCP as the primary cloud platform | Accepted | 2026-11-20 |

## How to Add a New ADR

1. Copy `.agile/templates/adr-template.md`.
2. Name it `NNN-short-title.md` (increment the number).
3. Fill in the context, decision, alternatives, and consequences.
4. Get it reviewed by the Architect + one other person.
5. Add it to the index above.

## When to Write an ADR

- Choosing a technology, framework, or service.
- Changing the data model in a non-trivial way.
- Changing service boundaries or communication patterns.
- Deciding on a security or compliance approach.
- Any decision someone might question in 3 months.
