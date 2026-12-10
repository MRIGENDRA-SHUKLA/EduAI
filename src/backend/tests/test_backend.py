"""
Unit & Integration Test Suite for EduAI Backend
Tests Database operations, Strict Scoping/RBAC, K-12 Stream Counseling,
and Dedicated UPSC Competitive Track.
"""

import unittest
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

try:
    from src.backend.db import get_connection, seed_database
    from src.ai.ai_engine import EduAIEngine
    from src.backend.server import generate_subject_deep_dive
except ImportError:
    from backend.db import get_connection, seed_database
    from ai.ai_engine import EduAIEngine
    from backend.server import generate_subject_deep_dive

class TestEduAICore(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        seed_database()
        cls.conn = get_connection()
        cls.engine = EduAIEngine()

    @classmethod
    def tearDownClass(cls):
        cls.conn.close()

    def test_database_students_exist(self):
        c = self.conn.cursor()
        c.execute("SELECT COUNT(*) as count FROM students")
        count = c.fetchone()["count"]
        self.assertGreaterEqual(count, 10, "Should have all 10 longitudinal students")

    def test_full_dataset_exam_results(self):
        c = self.conn.cursor()
        c.execute("SELECT COUNT(*) as count FROM exam_results")
        count = c.fetchone()["count"]
        self.assertEqual(count, 540, "Must have exactly all 540 exam summary records")

    def test_full_dataset_question_evaluations(self):
        c = self.conn.cursor()
        c.execute("SELECT COUNT(*) as count FROM question_evaluations")
        count = c.fetchone()["count"]
        self.assertEqual(count, 4200, "Must have all 4,200 question-level records")

    def test_cross_class_handoffs_exist(self):
        c = self.conn.cursor()
        c.execute("SELECT * FROM cross_class_handoffs WHERE student_id = 'S03'")
        rows = c.fetchall()
        self.assertGreaterEqual(len(rows), 1, "S03 (Rohan) should have cross-class handoff data")
        self.assertIn("algebraic", rows[0]["persistent_roadblocks"].lower())

    def test_k12_stream_counseling_profile(self):
        c = self.conn.cursor()
        c.execute("SELECT * FROM k12_counseling_profiles WHERE student_id = 'S01'")
        profile = c.fetchone()
        self.assertIsNotNone(profile, "S01 (Aarav) must have a K-12 stream profile")
        self.assertIn("STEM", profile["recommended_stream"])
        self.assertGreaterEqual(profile["stem_score"], 95.0)

    def test_upsc_aspirant_profile_separated(self):
        c = self.conn.cursor()
        c.execute("SELECT * FROM upsc_aspirant_profiles WHERE user_id = 'U_B2C_UPSC'")
        profile = c.fetchone()
        self.assertIsNotNone(profile, "UPSC aspirant track must be separate")
        self.assertIn("UPSC Civil Services", profile["target_exam"])
        self.assertGreaterEqual(profile["essay_score"], 130.0)

    def test_parent_data_isolation_integrity(self):
        c = self.conn.cursor()
        # Verify parent U_P01 is strictly linked to S01 (Aarav) only
        c.execute("SELECT linked_student_id FROM users WHERE id = 'U_P01'")
        linked = c.fetchone()["linked_student_id"]
        self.assertEqual(linked, "S01", "Parent U_P01 must only be linked to S01")

        # Verify parent U_P03 is strictly linked to S03 (Rohan) only
        c.execute("SELECT linked_student_id FROM users WHERE id = 'U_P03'")
        linked = c.fetchone()["linked_student_id"]
        self.assertEqual(linked, "S03", "Parent U_P03 must only be linked to S03")

    def test_english_deep_dive_domains(self):
        sample_q = [
            {"question": "Q1", "error_tags": "verb tense; future perfect", "answer_text_marked": "will have ~~finish~~ [[finished]]"},
            {"question": "Q2", "error_tags": "run-on sentence; syntax", "answer_text_plain": "He went home he slept."},
            {"question": "Q3", "error_tags": "superlative of good", "answer_text_marked": "the ~~most good~~ [[best]]"}
        ]
        res = generate_subject_deep_dive("English", "S03", "Rohan Verma", 9, "UT-3", sample_q, None)
        self.assertEqual(res["subject"], "English")
        domain_titles = [d["title"] for d in res["domains"]]
        self.assertTrue(any("Tense" in t for t in domain_titles))
        self.assertTrue(any("Syntax" in t for t in domain_titles))
        self.assertTrue(any("Vocabulary" in t for t in domain_titles))
        self.assertTrue(any("Composition" in t for t in domain_titles))

    def test_maths_deep_dive_domains(self):
        sample_q = [
            {"question": "Q1", "error_tags": "algebraic inverse; -(2x-3)", "answer_text_marked": "-2x ~~- 3~~ [[+ 3]]"},
            {"question": "Q2", "error_tags": "'let' step missing; units", "answer_text_plain": "x = 45"},
            {"question": "Q3", "error_tags": "coordinate geometry; (0, 7) on y-axis", "answer_text_plain": "lies on x axis"}
        ]
        res = generate_subject_deep_dive("Maths", "S03", "Rohan Verma", 9, "UT-3", sample_q, None)
        self.assertEqual(res["subject"], "Mathematics")
        domain_titles = [d["title"] for d in res["domains"]]
        self.assertTrue(any("Algebraic" in t for t in domain_titles))
        self.assertTrue(any("Step" in t for t in domain_titles))
        self.assertTrue(any("Coordinate" in t for t in domain_titles))
        self.assertTrue(any("Prerequisite" in t for t in domain_titles))

    def test_science_deep_dive_domains(self):
        sample_q = [
            {"question": "Q1", "error_tags": "rolling friction; ball bearing", "answer_text_plain": "increases friction"},
            {"question": "Q2", "error_tags": "chemical formula; valency", "answer_text_plain": "AlSO4"},
            {"question": "Q3", "error_tags": "intercropping vs mixed cropping", "answer_text_plain": "same thing"}
        ]
        res = generate_subject_deep_dive("Science", "S03", "Rohan Verma", 9, "UT-3", sample_q, None)
        self.assertEqual(res["subject"], "Science")
        domain_titles = [d["title"] for d in res["domains"]]
        self.assertTrue(any("Mechanics" in t for t in domain_titles))
        self.assertTrue(any("Formula" in t for t in domain_titles))
        self.assertTrue(any("Biological" in t for t in domain_titles))
        self.assertTrue(any("Empirical" in t for t in domain_titles))

    def test_student_centric_cross_class_handoff_data(self):
        c = self.conn.cursor()
        c.execute("SELECT COUNT(DISTINCT student_id) as student_count, COUNT(*) as total_records FROM cross_class_handoffs")
        row = c.fetchone()
        self.assertEqual(row["student_count"], 10, "All 10 longitudinal students must have cross-class handoffs")
        self.assertEqual(row["total_records"], 20, "Must have exactly 20 handoff transitions (2 per student: 7->8 and 8->9)")

    def test_student_handoff_subject_pain_points(self):
        from src.backend.server import generate_student_handoff_insights
        c = self.conn.cursor()
        c.execute("SELECT * FROM students WHERE id = 'S03'")
        st = dict(c.fetchone())
        c.execute("SELECT * FROM cross_class_handoffs WHERE student_id = 'S03' ORDER BY to_grade")
        ho_records = [dict(r) for r in c.fetchall()]

        sample_traj = {
            7: {"Maths": 74.0, "English": 78.0, "Science": 76.0, "Overall": 76.0},
            8: {"Maths": 80.0, "English": 88.0, "Science": 82.0, "Overall": 83.3},
            9: {"Maths": 85.0, "English": 92.0, "Science": 88.0, "Overall": 88.3}
        }
        insights = generate_student_handoff_insights(st, sample_traj, ho_records)
        self.assertEqual(len(insights), 3, "Must produce pain points for all 3 core subjects: Maths, English, Science")
        
        subj_names = [p["subject"] for p in insights]
        self.assertIn("Maths", subj_names)
        self.assertIn("English", subj_names)
        self.assertIn("Science", subj_names)

        math_p = next(p for p in insights if p["subject"] == "Maths")
        self.assertGreater(math_p["growth_delta"], 0, "Maths should reflect 3-year growth delta")
        self.assertTrue(len(math_p["gaps"]) > 0, "Maths should have identified gaps")
        self.assertTrue(len(math_p["day_one_action_plan"]) > 0, "Maths should have Day-One educator action plan")

    def test_subject_radar_and_learnability_profile(self):
        from src.backend.server import compute_subject_radar_and_learnability
        c = self.conn.cursor()
        c.execute("SELECT * FROM students WHERE id = 'S03'")
        st = dict(c.fetchone())
        sample_traj = {
            7: {"Maths": 74.0, "English": 78.0, "Science": 76.0},
            8: {"Maths": 80.0, "English": 88.0, "Science": 82.0},
            9: {"Maths": 85.0, "English": 92.0, "Science": 88.0}
        }
        radar_data, learnability = compute_subject_radar_and_learnability(st, sample_traj, "S03", self.conn)
        
        # Verify 3 subjects in radar data
        self.assertIn("Maths", radar_data)
        self.assertIn("English", radar_data)
        self.assertIn("Science", radar_data)

        # Verify each subject has exactly 5 axes
        for subj in ["Maths", "English", "Science"]:
            axes = radar_data[subj]["axes"]
            self.assertEqual(len(axes), 5, f"{subj} radar chart must have exactly 5 parameters")
            # 5th axis must evaluate learning agility / retention
            self.assertTrue(any("Learning Agility" in a["parameter"] for a in axes), f"{subj} radar must include Learning Agility")

        # Verify learnability profile metrics
        self.assertIn("overall_agility_score", learnability)
        self.assertIn("learnability_rating", learnability)
        self.assertIn("remediation_velocity", learnability)
        self.assertIn("long_term_retention", learnability)
        self.assertIn("feedback_responsiveness", learnability)
        self.assertIn("cognitive_archetype", learnability)
        self.assertGreater(learnability["overall_agility_score"], 60)

if __name__ == "__main__":
    unittest.main()
