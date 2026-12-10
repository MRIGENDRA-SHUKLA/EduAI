# AI Pipeline Coding Rules

> **Owner:** AI Engineer  
> **Last Reviewed:** 2026-11-20

## Gemini API Usage

1. **Always use structured output.** Set `response_mime_type="application/json"` and define a `response_schema` with Pydantic or a JSON schema.
2. **Version every prompt.** Store prompts as markdown files in `src/ai/prompts/` with a version identifier (e.g., `writing_analysis_v3.md`).
3. **Log every API call:** input tokens, output tokens, model used, latency, prompt version. Store in `ai_analysis_results` table.
4. **Use Gemini 1.5 Flash** as the default model for cost efficiency. Escalate to Pro only when Flash quality is insufficient for a specific task.
5. **Set temperature to 0** for analysis and grading tasks. Deterministic output is critical.
6. **Set safety settings** to allow educational content (student answers may contain violent/mature themes in literature essays).

## Prompt Engineering Rules

1. **System prompt → Task description → Input → Output schema.** This order, always.
2. **Include 2–3 few-shot examples** in every analysis prompt.
3. **Never put student PII in the system prompt.** Student data goes only in the user message.
4. **Use a marking scheme** as grounding context — the prompt must compare student answers against the marking scheme, not make up answers.
5. **Define explicit error categories** (conceptual, calculation, careless, incomplete, language) in the prompt.
6. **Ask the model to quote the student's exact text** when flagging an error. No vague references.

## Error Pattern Schema (Standard Output)

```json
{
  "student_id": "S03",
  "subject": "Math",
  "total_marks": 15,
  "max_marks": 20,
  "questions": [
    {
      "question_number": "3a",
      "marks_given": 2,
      "marks_possible": 4,
      "student_answer_excerpt": "x = 15/3 = 3",
      "error_type": "conceptual",
      "error_detail": "Applied division instead of subtraction in step 2",
      "correct_approach": "x + 3 = 15, so x = 15 - 3 = 12",
      "prerequisite_gap": "Inverse operations in linear equations"
    }
  ],
  "overall_patterns": [
    "Consistently confuses inverse operations",
    "Strong in geometry, weak in algebra"
  ]
}
```

## Eval & Quality

1. **Maintain eval sets** in `evals/` — real sample inputs paired with expected outputs.
2. **Run evals on every prompt change** — track accuracy, false positives, false negatives.
3. **Alert threshold:** if eval accuracy drops below 80% on any category, block the prompt change.
4. **No prompt goes to production without passing evals.**

## Cost Management

1. **Track token usage** per analysis call and per sprint.
2. **Batch small images** when possible (Gemini supports multi-image input).
3. **Cache results** — don't re-analyze the same document twice (check `uploaded_documents.status`).
4. **Set a per-student token budget** alert.

## Safety & Privacy

1. **Never send real student names** to the model if avoidable — use student IDs.
2. **Don't store model prompts or responses** containing PII in logs (redact or reference by ID).
3. **No model-generated grades go to parents without teacher review** in MVP.
