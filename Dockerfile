# EduAI — Google Cloud Run & Buildathon Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Prevent Python from writing .pyc files & buffer stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PORT=8080

# Install AlloyDB PostgreSQL dependencies
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy application source code & data
COPY src/ /app/src/
COPY ["synthetic_answer_sheets_C9_UT3_UT4_Final (1)/", "/app/synthetic_answer_sheets_C9_UT3_UT4_Final (1)/"]

# Seed the database inside the container
RUN python3 src/backend/db.py

EXPOSE 8080

CMD ["python3", "src/backend/server.py"]
