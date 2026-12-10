# EduAI — Data Model (MVP)

> **Owner:** Backend Engineer  
> **Last Reviewed:** 2026-11-20

## Core Entities

```
┌──────────┐     ┌──────────┐     ┌──────────┐
│  School  │────<│  Class   │────<│ Student  │
└──────────┘     └──────────┘     └──────────┘
                                       │
                      ┌────────────────┤
                      ▼                ▼
                ┌──────────┐    ┌────────────┐
                │  Parent  │    │   Exam     │
                │ (linked) │    │  Result    │
                └──────────┘    └──────┬─────┘
                                      │
                                      ▼
                                ┌────────────┐
                                │  Uploaded  │
                                │  Document  │
                                └──────┬─────┘
                                       │
                                       ▼
                                ┌────────────┐
                                │ AI Analysis│
                                │  Result    │
                                └────────────┘
```

## Table Definitions (PostgreSQL)

### schools
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(255) | |
| city | VARCHAR(100) | |
| curriculum | VARCHAR(50) | british, cbse, moe, us |
| created_at | TIMESTAMPTZ | |

### users
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| firebase_uid | VARCHAR(128) | Unique, from Firebase Auth |
| email | VARCHAR(255) | |
| full_name | VARCHAR(255) | |
| role | ENUM | admin, teacher, parent |
| school_id | UUID | FK → schools |
| created_at | TIMESTAMPTZ | |

### classes
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| school_id | UUID | FK → schools |
| name | VARCHAR(50) | e.g. "Class 9-A" |
| grade | INT | 7, 8, 9 etc. |
| academic_year | VARCHAR(10) | "2026-27" |
| teacher_id | UUID | FK → users (class teacher) |

### students
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| school_id | UUID | FK → schools |
| class_id | UUID | FK → classes |
| full_name | VARCHAR(255) | |
| roll_number | VARCHAR(20) | |
| parent_id | UUID | FK → users (nullable) |
| created_at | TIMESTAMPTZ | |

### exams
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| school_id | UUID | FK → schools |
| class_id | UUID | FK → classes |
| name | VARCHAR(100) | "UT-1", "Half-Yearly", "Final" |
| subject | VARCHAR(50) | "Math", "English", "Science" |
| max_marks | INT | 20 or 40 |
| exam_date | DATE | |

### exam_results
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| exam_id | UUID | FK → exams |
| student_id | UUID | FK → students |
| marks_obtained | DECIMAL(5,2) | |
| percentage | DECIMAL(5,2) | Computed |
| entered_by | UUID | FK → users |
| created_at | TIMESTAMPTZ | |

### uploaded_documents
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| exam_id | UUID | FK → exams (nullable) |
| student_id | UUID | FK → students |
| uploaded_by | UUID | FK → users |
| file_type | ENUM | pdf, image |
| gcs_path | TEXT | Cloud Storage path |
| file_name | VARCHAR(255) | Original file name |
| file_size_bytes | BIGINT | |
| status | ENUM | uploaded, processing, analyzed, failed |
| created_at | TIMESTAMPTZ | |

### ai_analysis_results
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| document_id | UUID | FK → uploaded_documents |
| student_id | UUID | FK → students |
| exam_id | UUID | FK → exams (nullable) |
| transcription | TEXT | Extracted text from the document |
| error_patterns | JSONB | Structured error/pattern data from Gemini |
| summary | TEXT | Human-readable summary |
| model_used | VARCHAR(50) | "gemini-1.5-flash" etc. |
| prompt_version | VARCHAR(20) | Version of the prompt used |
| processing_time_ms | INT | Latency tracking |
| created_at | TIMESTAMPTZ | |

## Multi-Tenancy
- All queries are scoped by `school_id`.
- Row-Level Security (RLS) policies enforce tenant isolation.
- Teachers see only their classes; parents see only their children.

## Indexes
- `users(firebase_uid)` — unique, login lookup
- `students(school_id, class_id)` — class roster queries
- `exam_results(student_id, exam_id)` — student result lookup
- `uploaded_documents(student_id, status)` — processing queue
- `ai_analysis_results(student_id)` — pattern retrieval
