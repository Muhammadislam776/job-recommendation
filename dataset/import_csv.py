import os
import sys
import argparse
import pandas as pd

# Add backend directory to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend')))

from app import create_app, db
from app.models import Job
from ml.data_preprocessing import JobDataPreprocessor

def import_jobs_from_csv(csv_path: str, clear_existing: bool = False):
    print(f"📥 Loading dataset from: {csv_path}")
    if not os.path.exists(csv_path):
        print(f"❌ Error: File not found at {csv_path}")
        return False

    app = create_app()
    with app.app_context():
        if clear_existing:
            print("⚠️ Clearing existing jobs from database...")
            Job.query.delete()
            db.session.commit()

        preprocessor = JobDataPreprocessor()
        df = preprocessor.load_and_clean_data(csv_path)
        print(f"✅ Preprocessed {len(df)} unique job postings.")

        added_count = 0
        updated_count = 0

        for _, row in df.iterrows():
            title = str(row['title']).strip()
            company = str(row['company']).strip()
            
            existing = Job.query.filter_by(title=title, company=company).first()
            skills_str = ", ".join(row['parsed_skills'])

            if existing:
                existing.description = str(row['description'])
                existing.required_skills = skills_str
                existing.category = str(row['category'])
                existing.location = str(row['location'])
                existing.experience = str(row['experience'])
                existing.employment_type = str(row['employment_type'])
                existing.salary = str(row['salary'])
                updated_count += 1
            else:
                job = Job(
                    title=title,
                    company=company,
                    description=str(row['description']),
                    required_skills=skills_str,
                    category=str(row['category']),
                    location=str(row['location']),
                    experience=str(row['experience']),
                    employment_type=str(row['employment_type']),
                    salary=str(row['salary'])
                )
                db.session.add(job)
                added_count += 1

        db.session.commit()
        print(f"🎉 Import complete! Added: {added_count}, Updated: {updated_count}. Total jobs in DB: {Job.query.count()}")
        return True

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description="Import Jobs Dataset into Database")
    parser.add_argument('--file', type=str, default=os.path.join(os.path.dirname(__file__), 'jobs.csv'), help="Path to jobs CSV")
    parser.add_argument('--clear', action='store_true', help="Clear existing jobs before import")
    args = parser.parse_args()

    import_jobs_from_csv(args.file, args.clear)
