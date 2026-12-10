# EduAI — AI Evaluation Sets

> **Owner:** AI Engineer  
> **Last Reviewed:** 2026-11-20

## Purpose

This directory contains **evaluation datasets** for testing EduAI's AI analysis pipeline. Every prompt change must pass these evals before going to production.

## Structure

```
evals/
├── README.md                     # This file
├── writing_analysis/             # English essay error detection
│   ├── input_01.json             # Sample student answer (image path + marking scheme)
│   ├── expected_01.json          # Expected structured output
│   ├── input_02.json
│   ├── expected_02.json
│   └── ...
├── math_analysis/                # Math error detection
│   ├── input_01.json
│   ├── expected_01.json
│   └── ...
└── science_analysis/             # Science error detection
    ├── input_01.json
    ├── expected_01.json
    └── ...
```

## Input Format

```json
{
  "student_id": "S03",
  "exam": "C9_UT3",
  "subject": "Math",
  "image_paths": ["path/to/answer_sheet_p1.jpg", "path/to/answer_sheet_p2.jpg"],
  "marking_scheme_path": "path/to/marking_scheme.md",
  "question_paper_path": "path/to/question_paper.pdf"
}
```

## Expected Output Format

Matches the standard error pattern schema defined in `docs/coding-rules/ai-rules.md`.

## Rules

1. At least **5 eval cases per prompt** (happy path + edge cases).
2. Use data from `synthetic_answer_sheets_C9_UT3_UT4_Final (1)/` as source material.
3. Evals run automatically on every prompt version change.
4. **Alert threshold:** accuracy < 80% on any category → prompt change is blocked.
5. Human reviews eval results before any prompt goes to production.
