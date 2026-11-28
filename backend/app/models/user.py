from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from . import db

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default='job_seeker', nullable=False)  # 'admin' or 'job_seeker'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    profile = db.relationship('UserProfile', backref='user', uselist=False, cascade='all, delete-orphan')
    skills = db.relationship('UserSkill', backref='user', cascade='all, delete-orphan')
    recommendations = db.relationship('Recommendation', backref='user', cascade='all, delete-orphan')
    skill_gaps = db.relationship('SkillGap', backref='user', cascade='all, delete-orphan')
    saved_jobs = db.relationship('SavedJob', backref='user', cascade='all, delete-orphan')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'full_name': self.full_name,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'has_profile': self.profile is not None
        }


class UserProfile(db.Model):
    __tablename__ = 'user_profiles'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, unique=True)
    education = db.Column(db.String(255), nullable=True)
    degree = db.Column(db.String(150), nullable=True)
    university = db.Column(db.String(200), nullable=True)
    experience = db.Column(db.Text, nullable=True)
    technical_skills = db.Column(db.Text, nullable=True)  # Comma-separated or JSON string
    soft_skills = db.Column(db.Text, nullable=True)
    certifications = db.Column(db.Text, nullable=True)
    projects = db.Column(db.Text, nullable=True)
    preferred_location = db.Column(db.String(100), nullable=True)
    preferred_category = db.Column(db.String(100), nullable=True)
    resume_path = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'education': self.education or '',
            'degree': self.degree or '',
            'university': self.university or '',
            'experience': self.experience or '',
            'technical_skills': [s.strip() for s in (self.technical_skills or '').split(',') if s.strip()],
            'soft_skills': [s.strip() for s in (self.soft_skills or '').split(',') if s.strip()],
            'certifications': self.certifications or '',
            'projects': self.projects or '',
            'preferred_location': self.preferred_location or '',
            'preferred_category': self.preferred_category or '',
            'resume_path': self.resume_path or '',
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class UserSkill(db.Model):
    __tablename__ = 'user_skills'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    skill_name = db.Column(db.String(100), nullable=False)
    skill_type = db.Column(db.String(50), default='technical')  # 'technical' or 'soft'

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'skill_name': self.skill_name,
            'skill_type': self.skill_type
        }
