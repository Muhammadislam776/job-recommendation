from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

from .user import User, UserProfile, UserSkill
from .job import Job, Recommendation, SkillGap, SavedJob

__all__ = ['db', 'User', 'UserProfile', 'UserSkill', 'Job', 'Recommendation', 'SkillGap', 'SavedJob']
