from datetime import datetime
import json
from . import db

class Job(db.Model):
    __tablename__ = 'jobs'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False, index=True)
    company = db.Column(db.String(150), nullable=False, index=True)
    description = db.Column(db.Text, nullable=False)
    required_skills = db.Column(db.Text, nullable=False)  # Comma-separated or JSON list of skills
    category = db.Column(db.String(100), nullable=False, index=True)
    location = db.Column(db.String(100), nullable=False, index=True)
    experience = db.Column(db.String(100), nullable=True)  # e.g., '0-2 years', '3-5 years', 'Mid-Level'
    employment_type = db.Column(db.String(50), default='Full-time')  # Full-time, Remote, Contract, Part-time
    salary = db.Column(db.String(100), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    recommendations = db.relationship('Recommendation', backref='job', cascade='all, delete-orphan')
    skill_gaps = db.relationship('SkillGap', backref='job', cascade='all, delete-orphan')
    saved_by = db.relationship('SavedJob', backref='job', cascade='all, delete-orphan')

    def get_skills_list(self):
        if not self.required_skills:
            return []
        # Support JSON list or comma separated
        try:
            parsed = json.loads(self.required_skills)
            if isinstance(parsed, list):
                return [str(s).strip() for s in parsed if str(s).strip()]
        except Exception:
            pass
        return [s.strip() for s in self.required_skills.split(',') if s.strip()]

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'company': self.company,
            'description': self.description,
            'required_skills': self.get_skills_list(),
            'category': self.category,
            'location': self.location,
            'experience': self.experience or 'Not specified',
            'employment_type': self.employment_type or 'Full-time',
            'salary': self.salary or 'Competitive',
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Recommendation(db.Model):
    __tablename__ = 'recommendations'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    job_id = db.Column(db.Integer, db.ForeignKey('jobs.id', ondelete='CASCADE'), nullable=False, index=True)
    match_score = db.Column(db.Float, nullable=False)  # Normalized percentage 0 - 100
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'job_id': self.job_id,
            'match_score': round(self.match_score, 1),
            'job': self.job.to_dict() if self.job else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class SkillGap(db.Model):
    __tablename__ = 'skill_gaps'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    job_id = db.Column(db.Integer, db.ForeignKey('jobs.id', ondelete='CASCADE'), nullable=False, index=True)
    matched_skills = db.Column(db.Text, nullable=False)  # JSON list
    missing_skills = db.Column(db.Text, nullable=False)  # JSON list
    skill_match_percentage = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        try:
            matched = json.loads(self.matched_skills)
        except Exception:
            matched = [s.strip() for s in self.matched_skills.split(',') if s.strip()]

        try:
            missing = json.loads(self.missing_skills)
        except Exception:
            missing = [s.strip() for s in self.missing_skills.split(',') if s.strip()]

        return {
            'id': self.id,
            'user_id': self.user_id,
            'job_id': self.job_id,
            'matched_skills': matched,
            'missing_skills': missing,
            'skill_match_percentage': round(self.skill_match_percentage, 1),
            'job': self.job.to_dict() if self.job else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class SavedJob(db.Model):
    __tablename__ = 'saved_jobs'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    job_id = db.Column(db.Integer, db.ForeignKey('jobs.id', ondelete='CASCADE'), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    __table_args__ = (
        db.UniqueConstraint('user_id', 'job_id', name='uq_user_job_saved'),
    )

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'job_id': self.job_id,
            'job': self.job.to_dict() if self.job else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
