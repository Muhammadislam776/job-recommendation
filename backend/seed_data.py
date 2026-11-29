import os
import sys

# Ensure backend root is in sys.path
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from app import create_app, db
from app.models import User, UserProfile, UserSkill, Job, Recommendation, SkillGap, SavedJob
from ml.recommendation_engine import JobRecommendationEngine
from ml.skill_gap_analyzer import SkillGapAnalyzer
import json

def seed_database():
    app = create_app()
    with app.app_context():
        print("🌱 Seeding database with initial users and ML recommendations...")

        # 1. Create or update Admin User
        admin = User.query.filter_by(email='admin@smartjobs.com').first()
        if not admin:
            admin = User(full_name='System Administrator', email='admin@smartjobs.com', role='admin')
            admin.set_password('admin123')
            db.session.add(admin)
            db.session.commit()
            print("👤 Created Admin: admin@smartjobs.com / admin123")
        else:
            admin.set_password('admin123')
            admin.role = 'admin'
            db.session.commit()
            print("👤 Updated Admin: admin@smartjobs.com")

        # 2. Create or update Candidate User
        candidate = User.query.filter_by(email='candidate@smartjobs.com').first()
        if not candidate:
            candidate = User(full_name='Alex Morgan', email='candidate@smartjobs.com', role='job_seeker')
            candidate.set_password('user123')
            db.session.add(candidate)
            db.session.commit()
            print("👤 Created Candidate: candidate@smartjobs.com / user123")
        else:
            candidate.set_password('user123')
            db.session.commit()
            print("👤 Updated Candidate: candidate@smartjobs.com")

        # 3. Configure Candidate Profile
        profile = UserProfile.query.filter_by(user_id=candidate.id).first()
        candidate_skills = ['python', 'sql', 'pandas', 'machine learning', 'scikit-learn', 'docker', 'git', 'rest api']
        
        if not profile:
            profile = UserProfile(
                user_id=candidate.id,
                education='B.S. Computer Science - NUST Islamabad',
                degree='Bachelor of Science in Computer Science',
                university='National University of Sciences and Technology (NUST)',
                experience='3 years of professional experience developing machine learning models, statistical analysis, and Python microservices.',
                technical_skills=", ".join(candidate_skills),
                soft_skills='Problem Solving, Critical Thinking, Teamwork, Communication',
                preferred_category='Data Scientist',
                preferred_location='Lahore, Punjab',
                certifications='Google Data Analytics Professional Certificate; AWS Certified Machine Learning',
                projects='Smart Job Recommendation & Skill Gap Analyzer with TF-IDF and Cosine Similarity.'
            )
            db.session.add(profile)
        else:
            profile.degree = 'Bachelor of Science in Computer Science'
            profile.university = 'National University of Sciences and Technology (NUST)'
            profile.education = 'B.S. Computer Science - NUST Islamabad'
            profile.experience = '3 years of professional experience developing machine learning models, statistical analysis, and Python microservices.'
            profile.technical_skills = ", ".join(candidate_skills)
            profile.preferred_category = 'Data Scientist'
            profile.preferred_location = 'Lahore, Punjab'
            profile.preferred_location = 'Remote, US'
            profile.certifications = 'AWS Certified Cloud Practitioner'
            profile.projects = 'Engineered an automated job recommendation engine with TF-IDF cosine similarity.'
        
        db.session.commit()

        # Sync UserSkills
        UserSkill.query.filter_by(user_id=candidate.id).delete()
        for s in candidate_skills:
            db.session.add(UserSkill(user_id=candidate.id, skill_name=s, skill_type='technical'))
        db.session.commit()

        # 4. Generate & Persist Real ML Recommendations for Candidate
        engine = JobRecommendationEngine()
        recs = engine.recommend_jobs_for_profile(profile.to_dict(), top_n=8)
        print(f"🤖 Computed {len(recs)} ML recommendations for candidate.")

        Recommendation.query.filter_by(user_id=candidate.id).delete()
        for r in recs:
            job = Job.query.filter_by(title=r['title'], company=r['company']).first()
            if job:
                rec_entry = Recommendation(user_id=candidate.id, job_id=job.id, match_score=r['match_percentage'])
                db.session.add(rec_entry)
        db.session.commit()

        # 5. Persist Initial Skill Gaps for Candidate on top 3 jobs
        SkillGap.query.filter_by(user_id=candidate.id).delete()
        for r in recs[:3]:
            job = Job.query.filter_by(title=r['title'], company=r['company']).first()
            if job:
                gap = SkillGapAnalyzer.analyze_skill_gap(candidate_skills, job.get_skills_list())
                gap_entry = SkillGap(
                    user_id=candidate.id,
                    job_id=job.id,
                    matched_skills=json.dumps(gap['matched_skills']),
                    missing_skills=json.dumps(gap['missing_skills']),
                    skill_match_percentage=gap['skill_match_percentage']
                )
                db.session.add(gap_entry)
        db.session.commit()

        # 6. Bookmark one job for saved jobs testing
        SavedJob.query.filter_by(user_id=candidate.id).delete()
        top_job = Job.query.filter_by(title=recs[0]['title'], company=recs[0]['company']).first()
        if top_job:
            db.session.add(SavedJob(user_id=candidate.id, job_id=top_job.id))
            db.session.commit()
            print(f"📌 Bookmarked top job: {top_job.title} for candidate.")

        print("✨ Database successfully seeded!")

if __name__ == '__main__':
    seed_database()
