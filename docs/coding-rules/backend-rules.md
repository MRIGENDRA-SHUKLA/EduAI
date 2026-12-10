# Backend Coding Rules

> **Owner:** Backend Engineer  
> **Last Reviewed:** 2026-11-20

## FastAPI Specific

1. **All endpoints return Pydantic response models.** No raw dicts.
2. **Use dependency injection** for DB sessions, auth, and config.
3. **Async all the way.** Use `async def` for route handlers and DB queries (SQLAlchemy async session).
4. **Validate all inputs** with Pydantic v2 models. Never trust client data.
5. **Use HTTP status codes correctly:**
   - 200 for success, 201 for created, 204 for no content
   - 400 for validation errors, 401 for unauthorized, 403 for forbidden, 404 for not found
   - 500 should never be intentional

## Database Rules

1. **All schema changes go through Alembic migrations.** No manual SQL on Cloud SQL.
2. **Never use `SELECT *`.** Specify columns.
3. **All queries must be scoped by `school_id`** (multi-tenancy).
4. **Use transactions** for multi-table writes.
5. **Index every column used in `WHERE` or `JOIN`.**
6. **Soft delete** for student records (add `deleted_at` column) — never hard delete student data.

## Auth & RBAC

1. **Firebase token verification** on every protected endpoint.
2. **Role checks** via dependency: `Depends(require_role("teacher"))`.
3. **Teachers** see only their own classes.
4. **Parents** see only their linked children.
5. **Admins** see everything within their school.
6. **Never expose `school_id` or `user_id` from other tenants.**

## File Upload

1. **Direct-to-GCS uploads** using signed URLs (don't stream through the backend).
2. **Validate file type** (PDF, JPG, PNG only) and **file size** (≤ 20 MB) before generating signed URL.
3. **Sanitize filenames** — strip special characters, generate a UUID-based path.
4. **Store GCS path in DB**, not the full URL.

## Error Handling

```python
# ✅ Good
try:
    result = await db.execute(query)
except IntegrityError as e:
    logger.error("Duplicate student record", student_id=student_id, error=str(e))
    raise HTTPException(status_code=409, detail="Student already exists")

# ❌ Bad
try:
    result = await db.execute(query)
except:
    pass
```

## Testing

1. **Use pytest + httpx** for API tests.
2. **Use a test database** (not the dev database).
3. **Factory fixtures** for creating test students, exams, etc.
4. **Test auth** — verify that role-based access is enforced.
