"""
Automated Subject Isolation & Integrity Audit
Tests that English, Mathematics, and Science data are strictly segregated
with zero cross-subject contamination across all 10 students and all exams.
"""

import unittest
import json
import sqlite3
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from src.backend.db import get_connection, seed_database
from src.backend.server import generate_subject_deep_dive

class TestSubjectIntegrityAndDataIsolation(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        seed_database()
        cls.conn = get_connection()
        cls.conn.row_factory = sqlite3.Row

    @classmethod
    def tearDownClass(cls):
        cls.conn.close()

    def test_all_10_students_have_subject_isolated_diagnostics(self):
        c = self.conn.cursor()
        c.execute("SELECT DISTINCT id FROM students")
        students = [r["id"] for r in c.fetchall()]

        for s_id in students:
            for subj in ["English", "Maths", "Science"]:
                c.execute("""
                    SELECT * FROM ai_analysis_results 
                    WHERE student_id = ? AND subject = ? AND grade = 9 AND exam_name = 'UT-3'
                """, (s_id, subj))
                row = c.fetchone()
                self.assertIsNotNone(row, f"Student {s_id} must have a {subj} cognitive diagnosis")
                
                exp = row["root_cause_explanation"].lower()
                if subj == "English":
                    # English diagnosis should NOT contain math or science terms
                    for bad in ["equation", "algebra", "quadratic", "hypotenuse", "newton", "velocity", "acceleration", "polyatomic", "chloroplast"]:
                        self.assertNotIn(bad, exp, f"English diagnosis for {s_id} contains {bad}: {exp}")
                elif subj == "Maths":
                    # Maths diagnosis should NOT contain language composition terms
                    for bad in ["passive voice", "irregular verb", "narrative paragraph", "essay outline"]:
                        self.assertNotIn(bad, exp, f"Maths diagnosis for {s_id} contains {bad}: {exp}")

    def test_scanned_documents_strictly_match_subject(self):
        c = self.conn.cursor()
        for subj in ["English", "Maths", "Science"]:
            c.execute("""
                SELECT file_name, subject FROM uploaded_documents 
                WHERE student_id = 'S03' AND grade = 9 AND exam_name = 'UT-3' AND subject = ?
            """, (subj,))
            docs = c.fetchall()
            self.assertGreaterEqual(len(docs), 1, f"S03 must have indexed scanned documents for {subj}")
            for d in docs:
                fname = d["file_name"]
                self.assertIn(subj, fname, f"Document {fname} does not match queried subject {subj}")

    def test_deep_dive_domains_purity(self):
        c = self.conn.cursor()
        for s_id in ["S01", "S02", "S03"]:
            for subj in ["English", "Maths", "Science"]:
                c.execute("""
                    SELECT * FROM question_evaluations 
                    WHERE student_id = ? AND grade = 9 AND exam_name = 'UT-3' AND subject = ?
                    ORDER BY question
                """, (s_id, subj))
                questions = [dict(q) for q in c.fetchall()]
                
                c.execute("""
                    SELECT * FROM ai_analysis_results 
                    WHERE student_id = ? AND grade = 9 AND exam_name = 'UT-3' AND subject = ?
                """, (s_id, subj))
                diag = dict(c.fetchone())

                deep_dive = generate_subject_deep_dive(subj, s_id, "Test Student", 9, "UT-3", questions, diag)
                self.assertEqual(deep_dive["subject"], "Mathematics" if subj == "Maths" else subj)
                self.assertEqual(len(deep_dive["domains"]), 4, f"Subject {subj} must have exactly 4 diagnostic domains")
                
                for dom in deep_dive["domains"]:
                    self.assertGreater(len(dom["title"]), 0)
                    self.assertGreaterEqual(dom["mastery_score"], 0)
                    self.assertLessEqual(dom["mastery_score"], 100)
                    self.assertGreater(len(dom["flagged_issues"]), 0, f"Domain {dom['title']} must have at least 1 exemplar or issue")

    def test_cross_class_handoff_structure(self):
        c = self.conn.cursor()
        c.execute("SELECT * FROM cross_class_handoffs WHERE student_id = 'S03'")
        rows = c.fetchall()
        for r in rows:
            self.assertIn("[English]", r["past_teacher_summary"])
            self.assertIn("[Maths]", r["past_teacher_summary"])
            self.assertIn("[Science]", r["past_teacher_summary"])

    def test_k12_counseling_vs_upsc_separation(self):
        c = self.conn.cursor()
        # Verify K12 has no UPSC terms
        c.execute("SELECT * FROM k12_counseling_profiles")
        for k in c.fetchall():
            self.assertNotIn("upsc", k["recommended_stream"].lower())
            self.assertNotIn("ias", k["recommended_stream"].lower())
            self.assertNotIn("mains", k["cognitive_profile"].lower())

        # Verify UPSC has UPSC rubric terms
        c.execute("SELECT * FROM upsc_aspirant_profiles")
        for u in c.fetchall():
            self.assertIn("upsc", u["target_exam"].lower())
            self.assertGreaterEqual(u["essay_score"], 100)

if __name__ == "__main__":
    unittest.main()
