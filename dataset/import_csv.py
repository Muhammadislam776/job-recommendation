"""
Dataset Import Utility — Smart Job Recommendation & Skill Gap Analyzer
========================================================================
This module provides import_jobs_from_csv() for use by both:
  - Flask admin routes (import at runtime)
  - CLI usage: python dataset/import_csv.py --clear

Real dataset columns (jobs.csv from Kaggle/user upload):
  job_id, job_title, role_family, company, city, province, job_type,
  experience_required_years, education_required, salary_min_pkr,
  salary_max_pkr, required_skills, preferred_skills,
  posted_date, deadline, description
"""
import sys
import os
import csv
import argparse

# Allow running standalone from project root
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND_DIR = os.path.join(ROOT, "backend")
for d in [ROOT, BACKEND_DIR]:
    if d not in sys.path:
        sys.path.insert(0, d)


def import_jobs_from_csv(csv_path: str = None, clear_existing: bool = False) -> bool:
    """
    Import jobs from CSV into the database via SQLAlchemy.
    Compatible with both the legacy (title/company/...) and new
    (job_title/role_family/city/...) column schemas.

    Args:
        csv_path: Absolute path to jobs CSV file. Defaults to dataset/jobs.csv.
        clear_existing: If True, delete all existing jobs before importing.

    Returns:
        True on success, False on error.
    """
    if not csv_path:
        csv_path = os.path.join(ROOT, "dataset", "jobs.csv")

    try:
        # Import Flask app context dependencies
        try:
            from app.models import db, Job
        except ImportError:
            from backend.app.models import db, Job

        if clear_existing:
            db.session.query(Job).delete()
            db.session.commit()
            print("✓ Cleared existing jobs.")

        imported = 0
        skipped = 0

        with open(csv_path, encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                try:
                    # ── Column mapping: new schema → internal ──────────────────
                    title    = (row.get("job_title")    or row.get("title", "")).strip()
                    company  = (row.get("company", "")).strip()
                    desc     = (row.get("description", "")).strip()
                    category = (row.get("role_family")  or row.get("category", "")).strip()
                    city     = row.get("city", "")
                    province = row.get("province", "")
                    if city or province:
                        location = f"{city}, {province}".strip(", ")
                    else:
                        location = row.get("location", "Remote")

                    emp_type = (row.get("job_type") or row.get("employment_type", "Full-time")).strip()

                    # Experience
                    exp_raw  = row.get("experience_required_years") or row.get("experience", "0")
                    try:
                        exp_val = float(exp_raw)
                        experience = "Fresher" if exp_val == 0 else f"{int(exp_val)}+ years"
                    except (ValueError, TypeError):
                        experience = str(exp_raw) if exp_raw else "Not specified"

                    # Salary
                    sal_min = row.get("salary_min_pkr") or row.get("salary", "")
                    sal_max = row.get("salary_max_pkr", "")
                    try:
                        salary = f"PKR {int(float(sal_min)):,} – {int(float(sal_max)):,}" if sal_min and sal_max else "Competitive"
                    except (ValueError, TypeError):
                        salary = str(sal_min) if sal_min else "Competitive"

                    # Skills: merge required + preferred
                    req_skills  = row.get("required_skills", "")
                    pref_skills = row.get("preferred_skills", "")
                    all_skills_parts = [s for s in [req_skills, pref_skills] if s and s.lower() != "nan"]
                    all_skills = "; ".join(all_skills_parts)
                    # Normalize semicolons → commas for display
                    all_skills = all_skills.replace(";", ", ")

                    if not title:
                        skipped += 1
                        continue

                    job = Job(
                        title=title,
                        company=company,
                        description=desc,
                        required_skills=all_skills,
                        category=category,
                        location=location,
                        experience=experience,
                        employment_type=emp_type,
                        salary=salary,
                    )
                    db.session.add(job)
                    imported += 1

                except Exception as row_err:
                    skipped += 1
                    print(f"  ✗ Skipped row: {row_err}")

        db.session.commit()
        print(f"✓ Imported {imported} jobs (skipped {skipped}) from {csv_path}")
        return True

    except Exception as e:
        print(f"✗ Import failed: {e}")
        return False


# ── CLI entry point ────────────────────────────────────────────────────────────
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Import jobs CSV into the SmartJobs database.")
    parser.add_argument("--clear", action="store_true", help="Clear existing jobs before importing.")
    parser.add_argument("--csv", default=None, help="Path to jobs CSV file (default: dataset/jobs.csv)")
    args = parser.parse_args()

    try:
        from app import create_app
        from app.models import db
    except ImportError:
        from backend.app import create_app
        from backend.app.models import db
    app = create_app()
    with app.app_context():
        db.create_all()
        success = import_jobs_from_csv(csv_path=args.csv, clear_existing=args.clear)
        if success:
            print("✅ Import completed successfully.")
        else:
            print("❌ Import failed.")
            sys.exit(1)
