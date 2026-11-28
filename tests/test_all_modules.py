import os
import sys
import unittest
import json

# Add backend directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend')))

from app import create_app, db
from app.models import User, UserProfile, UserSkill, Job, Recommendation, SkillGap, SavedJob
from ml.recommendation_engine import JobRecommendationEngine
from ml.skill_gap_analyzer import SkillGapAnalyzer
from ml.data_preprocessing import clean_text, normalize_skill, extract_skills_from_text
from app.services.resume_parser import ResumeParser

class ComprehensiveTestSuite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()
        cls.ctx = cls.app.app_context()
        cls.ctx.push()

    @classmethod
    def tearDownClass(cls):
        cls.ctx.pop()

    def test_01_nlp_preprocessing_and_skills(self):
        """Test text normalization, alias mapping, and skill extraction."""
        text = "Senior Python Developer with 4 years experience in K8s, Docker, and TF."
        cleaned = clean_text(text)
        self.assertNotIn(",", cleaned)
        self.assertIn("python", cleaned)

        self.assertEqual(normalize_skill("k8s"), "kubernetes")
        self.assertEqual(normalize_skill("tf"), "tensorflow")
        self.assertEqual(normalize_skill("js"), "javascript")

        skills = extract_skills_from_text("Deep Learning with PyTorch, TensorFlow, and Scikit-learn in Python.")
        self.assertIn("deep learning", skills)
        self.assertIn("pytorch", skills)
        self.assertIn("tensorflow", skills)
        self.assertIn("scikit-learn", skills)
        self.assertIn("python", skills)

    def test_02_recommendation_engine_ranking(self):
        """Test TF-IDF Cosine Similarity recommendations ranking."""
        engine = JobRecommendationEngine()
        profile = {
            'technical_skills': ['Python', 'Machine Learning', 'Deep Learning', 'PyTorch'],
            'preferred_category': 'Artificial Intelligence'
        }
        recs = engine.recommend_jobs_for_profile(profile, top_n=5)
        self.assertGreater(len(recs), 0)
        # First recommendation should have highest match score
        for i in range(len(recs) - 1):
            self.assertGreaterEqual(recs[i]['match_percentage'], recs[i+1]['match_percentage'])

    def test_03_skill_gap_and_roadmap(self):
        """Test skill gap percentage calculation and learning roadmap generator."""
        user_skills = ['python', 'sql', 'pandas', 'machine learning']
        job_skills = ['python', 'sql', 'pandas', 'tensorflow', 'deep learning', 'machine learning']

        gap = SkillGapAnalyzer.analyze_skill_gap(user_skills, job_skills)
        self.assertEqual(gap['matched_skills'], ['machine learning', 'pandas', 'python', 'sql'])
        self.assertEqual(gap['missing_skills'], ['deep learning', 'tensorflow'])
        self.assertAlmostEqual(gap['skill_match_percentage'], 66.7, places=1)

        roadmap = SkillGapAnalyzer.generate_learning_roadmap(gap['missing_skills'])
        self.assertEqual(len(roadmap), 2)
        self.assertIn('resources', roadmap[0])
        self.assertGreater(len(roadmap[0]['resources']), 0)

    def test_04_career_path_recommendations(self):
        """Test career role suggestions based on candidate skills."""
        user_skills = ['react', 'javascript', 'typescript', 'tailwind css']
        careers = SkillGapAnalyzer.recommend_career_paths(user_skills)
        self.assertGreater(len(careers), 0)
        # Should recommend Frontend Engineer or Full Stack
        titles = [c['title'] for c in careers]
        self.assertTrue('Frontend Engineer' in titles or 'Full Stack Developer' in titles)

    def test_05_job_comparison(self):
        """Test side-by-side job comparison matrix."""
        jobs = Job.query.limit(2).all()
        if len(jobs) >= 2:
            comp = SkillGapAnalyzer.compare_two_jobs(jobs[0].to_dict(), jobs[1].to_dict(), ['python', 'sql'])
            self.assertIn('job_a', comp)
            self.assertIn('job_b', comp)
            self.assertIn('common_skills', comp)

    def test_06_auth_and_protected_api(self):
        """Test login API, JWT generation, and /api/auth/me."""
        res = self.client.post('/api/auth/login', json={
            'email': 'candidate@smartjobs.com',
            'password': 'user123'
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        token = data['data']['access_token']
        self.assertIsNotNone(token)

        # Access protected route
        me_res = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {token}'})
        self.assertEqual(me_res.status_code, 200)
        me_data = me_res.get_json()
        self.assertEqual(me_data['data']['user']['email'], 'candidate@smartjobs.com')

    def test_07_jobs_api_endpoints(self):
        """Test public jobs query and pagination."""
        res = self.client.get('/api/jobs?limit=5')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertLessEqual(len(data['data']['jobs']), 5)
        self.assertIn('pagination', data['data'])

if __name__ == '__main__':
    unittest.main()
