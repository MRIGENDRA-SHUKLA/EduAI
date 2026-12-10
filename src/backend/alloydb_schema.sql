-- ==============================================================================
-- EduAI — Google Cloud AlloyDB for PostgreSQL Production Schema
-- Designed for High Availability, Vector Similarity Search (pgvector), and Strict RBAC
-- ==============================================================================

-- 1. Enable pgvector extension for AI concept embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Schools
CREATE TABLE IF NOT EXISTS schools (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    city VARCHAR(128) NOT NULL,
    curriculum VARCHAR(64) NOT NULL,
    plan_type VARCHAR(64) DEFAULT 'B2B_ENTERPRISE',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Users (RBAC)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(64) NOT NULL, -- admin, teacher, parent, student_b2c, upsc_aspirant
    business_model VARCHAR(32) NOT NULL, -- B2B, B2C
    school_id VARCHAR(64) REFERENCES schools(id) ON DELETE SET NULL,
    linked_student_id VARCHAR(64), -- Strict parent privacy scoping
    assigned_grade INT,           -- Strict teacher grade scoping
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Classes
CREATE TABLE IF NOT EXISTS classes (
    id VARCHAR(64) PRIMARY KEY,
    school_id VARCHAR(64) REFERENCES schools(id) ON DELETE CASCADE,
    grade INT NOT NULL,
    section VARCHAR(16) NOT NULL,
    academic_year VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Students
CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(64) PRIMARY KEY,
    school_id VARCHAR(64) REFERENCES schools(id) ON DELETE CASCADE,
    class_id VARCHAR(64) REFERENCES classes(id) ON DELETE SET NULL,
    full_name VARCHAR(255) NOT NULL,
    roll_number VARCHAR(64) NOT NULL,
    current_grade INT NOT NULL,
    parent_id VARCHAR(64),
    strengths JSONB DEFAULT '[]',
    critical_gaps JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 6. Exams
CREATE TABLE IF NOT EXISTS exams (
    id VARCHAR(64) PRIMARY KEY,
    school_id VARCHAR(64) REFERENCES schools(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    term VARCHAR(64) NOT NULL,
    subject VARCHAR(64) NOT NULL,
    grade INT NOT NULL,
    total_marks NUMERIC(6, 2) NOT NULL,
    exam_date DATE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 7. Exam Results (540 Records)
CREATE TABLE IF NOT EXISTS exam_results (
    id VARCHAR(64) PRIMARY KEY,
    exam_id VARCHAR(64) REFERENCES exams(id) ON DELETE CASCADE,
    student_id VARCHAR(64) REFERENCES students(id) ON DELETE CASCADE,
    marks_obtained NUMERIC(6, 2) NOT NULL,
    max_marks NUMERIC(6, 2) NOT NULL,
    percentage NUMERIC(6, 2) NOT NULL,
    exam_name VARCHAR(64) NOT NULL,
    subject VARCHAR(64) NOT NULL,
    grade INT NOT NULL,
    pages_available INT DEFAULT 1,
    teacher_remark TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 8. Question Evaluations (4,200 Records)
CREATE TABLE IF NOT EXISTS question_evaluations (
    id VARCHAR(64) PRIMARY KEY,
    exam_result_id VARCHAR(64) REFERENCES exam_results(id) ON DELETE CASCADE,
    student_id VARCHAR(64) REFERENCES students(id) ON DELETE CASCADE,
    question_number VARCHAR(32) NOT NULL,
    marks_obtained NUMERIC(6, 2) NOT NULL,
    max_marks NUMERIC(6, 2) NOT NULL,
    error_type VARCHAR(64) NOT NULL, -- conceptual, calculation, careless, linguistic, prerequisite_gap
    error_tag VARCHAR(128),
    student_plain_text TEXT,
    student_marked_text TEXT,
    diagnosis TEXT,
    prerequisite_gap TEXT,
    teacher_remediation TEXT,
    parent_action TEXT,
    confidence_score NUMERIC(4, 2) DEFAULT 0.95,
    embedding vector(768), -- Google Gemini Text-Embedding-004 representation
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 9. Uploaded Answer Sheets & Scans (1,090 Records)
CREATE TABLE IF NOT EXISTS uploaded_documents (
    id VARCHAR(64) PRIMARY KEY,
    student_id VARCHAR(64) REFERENCES students(id) ON DELETE CASCADE,
    grade INT NOT NULL,
    exam_name VARCHAR(64) NOT NULL,
    subject VARCHAR(64) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(32) NOT NULL, -- image, pdf
    file_path TEXT NOT NULL,
    ocr_status VARCHAR(32) DEFAULT 'VERIFIED_INGESTED',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 10. AI Cognitive Diagnostics (Google Gemini Vision Cache)
CREATE TABLE IF NOT EXISTS ai_analysis_results (
    id VARCHAR(64) PRIMARY KEY,
    student_id VARCHAR(64) REFERENCES students(id) ON DELETE CASCADE,
    subject VARCHAR(64) NOT NULL,
    exam_name VARCHAR(64) NOT NULL,
    grade INT NOT NULL,
    error_category VARCHAR(64),
    root_cause_explanation TEXT,
    prerequisite_gap TEXT,
    teacher_remediation_action TEXT,
    parent_action_plan TEXT,
    cognitive_narrative TEXT,
    flagged_issues JSONB DEFAULT '[]',
    deep_dive_domains JSONB DEFAULT '[]',
    confidence_score NUMERIC(4, 2) DEFAULT 0.95,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 11. Cross-Class Continuity Handoffs (Grades 7 -> 8 -> 9)
CREATE TABLE IF NOT EXISTS class_continuity_handoffs (
    id VARCHAR(64) PRIMARY KEY,
    student_id VARCHAR(64) REFERENCES students(id) ON DELETE CASCADE,
    from_grade INT NOT NULL,
    to_grade INT NOT NULL,
    academic_year VARCHAR(32) NOT NULL,
    past_teacher_summary TEXT,
    persistent_roadblocks TEXT,
    ai_incoming_teacher_brief TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 12. K-12 Subject & Stream Counseling Profiles
CREATE TABLE IF NOT EXISTS k12_counseling_profiles (
    student_id VARCHAR(64) PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
    recommended_stream VARCHAR(128) NOT NULL,
    stream_confidence NUMERIC(4, 2) NOT NULL,
    stem_score NUMERIC(5, 2) NOT NULL,
    commerce_score NUMERIC(5, 2) NOT NULL,
    humanities_score NUMERIC(5, 2) NOT NULL,
    cognitive_profile TEXT,
    recommended_electives JSONB DEFAULT '[]',
    career_pathways JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 13. Dedicated UPSC & Government Exam Portals (B2C Model)
CREATE TABLE IF NOT EXISTS upsc_aspirant_profiles (
    user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    target_exam VARCHAR(128) DEFAULT 'UPSC CSE 2027',
    optional_subject VARCHAR(128) DEFAULT 'PSIR',
    gs1_score NUMERIC(6, 2) DEFAULT 104.5,
    gs2_score NUMERIC(6, 2) DEFAULT 112.0,
    gs4_score NUMERIC(6, 2) DEFAULT 115.5,
    essay_score NUMERIC(6, 2) DEFAULT 138.0,
    prelims_readiness_pct NUMERIC(5, 2) DEFAULT 88.0,
    csat_readiness_pct NUMERIC(5, 2) DEFAULT 92.5,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS upsc_evaluations (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
    paper_type VARCHAR(64) NOT NULL, -- GS-1, GS-2, GS-3, GS-4, Essay
    question_title TEXT NOT NULL,
    marks_obtained NUMERIC(5, 2) NOT NULL,
    max_marks NUMERIC(5, 2) DEFAULT 15.0,
    introduction_rating TEXT,
    body_dimensions_rating TEXT,
    case_studies_rating TEXT,
    conclusion_rating TEXT,
    evaluator_feedback TEXT,
    model_answer_snippet TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for Lightning-Fast Filter Queries in AlloyDB
CREATE INDEX IF NOT EXISTS idx_exam_results_student ON exam_results(student_id);
CREATE INDEX IF NOT EXISTS idx_exam_results_grade_exam ON exam_results(grade, exam_name, subject);
CREATE INDEX IF NOT EXISTS idx_question_eval_student ON question_evaluations(student_id);
CREATE INDEX IF NOT EXISTS idx_uploaded_docs_lookup ON uploaded_documents(student_id, grade, exam_name, subject);
CREATE INDEX IF NOT EXISTS idx_ai_analysis_lookup ON ai_analysis_results(student_id, grade, exam_name, subject);
