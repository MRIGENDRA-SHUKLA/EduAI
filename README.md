# EduAI — Closed-Loop Student Intelligence & Diagnostic ERP

> **Google Buildathon Project** · Built with Google AI Studio (Gemini Vision), Google Cloud Run, and Antigravity.

EduAI transitions education from **reactive grading** (lagging report cards) to **real-time cognitive micro-interventions** (Bloom's 2-Sigma tutoring model). It solves the critical educational data loss problem across academic grades, provides granular question-level error diagnostics, and features distinct portals for **B2B School Enterprise** and **B2C Direct Student & UPSC Aspirant Enrollment**.

---

## 🌟 What's New & Core Architectural Upgrades

### 1. 🔒 Strict Role-Based Access Control (RBAC) & Data Isolation
- **👨‍👩‍👧 Parents see ONLY their own child**: A parent (e.g. Sunil Sharma - Father of Aarav `S01`) is strictly sandboxed to their child's records. They cannot see other students, class rosters, or other families' data.
- **👩‍🏫 Teachers see ONLY their assigned grade**: Class 7 Teacher sees Class 7; Class 8 Teacher sees Class 8; Class 9 Teacher sees Class 9.
- **👔 Principal & Admin have Master Visibility**: Can view school-wide trends, switch between any grade (7, 8, 9), and compare cross-cohort performance.

### 2. 📊 Full Multi-Year Dataset Ingestion (Zero Missing Data)
- **540 Exam Summary Records**: All 18 exams $\times$ 10 students $\times$ 3 subjects (Maths, English, Science) from Class 7 through Class 9.
- **4,200 Question-Level Records**: Every single question logged with marks, max marks, student plain text, and student marked text (including strike-throughs `~~word~~` and teacher red-ink corrections `[[word]]`).
- **1,090 Scanned Handwriting Images & PDFs**: High-resolution scanned exam papers indexed and served dynamically.

### 3. 🔍 Per-Exam Detailed Diagnostic Studio
- Interactive drill-down into **ANY exam** (Class 7–9, UT-1 to Final, Maths/English/Science):
  - **Official Teacher Remark** from exam records (e.g., *"Brilliant year, Aarav! Promoted to Class VIII"*).
  - **Scanned Student Paper** in high-resolution with zoom/pan controls.
  - **Question-by-Question Table**: Score, max marks, friction error tags (e.g., `inverse operations`, `passive voice`, `spelling`), student answers, and AI diagnosis.

### 4. 🧭 Clean Separation: K-12 Counseling vs. UPSC / Government Exam Track
- **K-12 Subject & Stream Counseling**:
  - Exclusively for K-12 students (Class 9/10) and their parents deciding **Class 11–12 Streams** (STEM/PCM, Bio-Sciences/PCB, Commerce with Applied Maths, Humanities).
  - Based on 3-year foundational trends, prerequisite gap mitigation, and elective packages.
- **Dedicated UPSC & Government Competitive Exam Portal (B2C Model)**:
  - Completely separated from K-12 classes!
  - Designed for competitive exam aspirants (UPSC Civil Services, State PSC, SSC CGL).
  - Features GS-1, GS-2, GS-3, GS-4, and Essay readiness trackers.
  - **UPSC Mains Answer Diagnostic Studio**: Evaluates Mains answers against official UPSC rubrics (Intro hook, PESTLE multi-dimensional body, case studies, and constitutional morality conclusion).

### 5. 🏢 B2B School System vs. 🚀 B2C Self-Enrollment
- **B2B School Enterprise**: School licenses, principal oversight, teacher grading co-pilots, and parent reporting.
- **B2C Self-Enrollment**: Independent student enrollment for homework diagnostics and direct competitive exam preparation.

---

## 🚀 Quick Start (Running Live)

EduAI runs with **zero external dependencies** using Python's built-in runtime and standard web APIs.

### 1. Start the Server
```bash
python3 src/backend/server.py
```
Server runs live at **`http://localhost:8000`**.

### 2. Run the Comprehensive Test Suite
```bash
python3 src/backend/tests/test_audit_subjects.py
python3 src/backend/tests/test_backend.py
```
*Output: All 15 unit & integration tests passing (verifying full 540 exams, 4,200 questions, strict parent data isolation, subject segregation, K-12 stream counseling, and separate UPSC track).*

---

## ☁️ Google Cloud Run Deployment

EduAI is fully containerized and pre-configured for automated serverless deployment to **Google Cloud Run** via Google Cloud Build.

### Quick Deploy (One Command)
Run the automated deployment script with your Google Cloud Project ID:
```bash
./deploy.sh <YOUR_GCP_PROJECT_ID> [REGION]
```
*Example:*
```bash
./deploy.sh eduai-buildathon-2026 me-central1
```

### Or Deploy Manually via `gcloud` CLI:
```bash
# 1. Authenticate & set project
gcloud auth login
gcloud config set project <YOUR_GCP_PROJECT_ID>

# 2. Enable necessary APIs
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

# 3. Deploy directly from source (Cloud Build builds the container automatically)
gcloud run deploy eduai \
  --source . \
  --region me-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --memory 512Mi \
  --cpu 1 \
  --set-env-vars ENVIRONMENT=production
```

Once deployment finishes, Google Cloud Run returns the live HTTPS service URL (e.g. `https://eduai-xxxx-uc.a.run.app`).

---

## 🎯 Testing Personas in the Web App

Open `http://localhost:8000` and use the **Active Persona** selector in the top-right header:

| Persona | Role Scope | What You Can Access |
|---|---|---|
| **👔 Principal Dr. Rajeshwar Sharma** | Master Admin | All grades (7, 8, 9), school-wide metrics, all students, all exams |
| **👩‍🏫 Ms. Sarah Jenkins** | Class 7 Teacher | Strictly Grade 7 students and Grade 7 exams |
| **👩‍🏫 Mrs. Anita Deshmukh** | Class 9 Teacher | Strictly Grade 9 students, Class 9 error heatmaps, and exam uploader |
| **👨‍👩‍👧 Sunil Sharma** | Parent of Aarav (S01) | **Strictly Aarav S01 only!** (No other students visible) |
| **👨‍👩‍👧 Amit Verma** | Parent of Rohan (S03) | **Strictly Rohan S03 only!** (No other students visible) |
| **🎒 Rohan Verma** | B2C Student | Independent learner view of personal exams and K-12 stream counseling |
| **🏛️ Aditya Rao** | UPSC CSE Aspirant | Dedicated B2C UPSC Mains Answer Evaluation & GS readiness portal |

---

## 📁 Project Structure

```
EduAI/
├── src/
│   ├── backend/
│   │   ├── db.py                 # SQLite DB with full 540 exams & 4,200 questions
│   │   ├── server.py             # REST API enforcing RBAC, exam detail, and UPSC tracks
│   │   ├── eduai.db              # Seeded database with authentic multi-year records
│   │   └── tests/
│   │       └── test_backend.py   # Complete test suite (7 tests, 100% OK)
│   ├── frontend/
│   │   ├── index.html            # User-friendly Single Page Application UI
│   │   ├── styles.css            # Responsive dark mode CSS design system
│   │   └── app.js                # Role controller, zoom viewer, and live API binding
│   └── ai/
│       └── ai_engine.py          # Gemini Vision + Cognitive Diagnostic Engine
├── Dockerfile                    # Google Cloud Run deployment container
├── docker-compose.yml            # Containerized setup
├── Makefile                      # Developer shortcut commands
└── README.md                     # Full documentation
```


## Contributors

- Yash Sharma ([@Yasharma608](https://github.com/Yasharma608))
- Mrigendra Shukla ([@MRIGENDRA-SHUKLA](https://github.com/MRIGENDRA-SHUKLA))

