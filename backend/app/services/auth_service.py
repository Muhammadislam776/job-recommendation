import re
from flask_jwt_extended import create_access_token
from ..models import db, User, UserProfile

class AuthService:
    @staticmethod
    def is_valid_email(email):
        pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'
        return bool(re.match(pattern, email))

    @classmethod
    def register(cls, full_name, email, password, role='job_seeker'):
        full_name = (full_name or '').strip()
        email = (email or '').strip().lower()

        if not full_name:
            return None, "Full name is required."
        if not email or not cls.is_valid_email(email):
            return None, "A valid email address is required."
        if not password or len(password) < 6:
            return None, "Password must be at least 6 characters long."

        role = 'admin' if role == 'admin' else 'job_seeker'

        # Check existing user
        if User.query.filter_by(email=email).first():
            return None, "An account with this email already exists."

        user = User(full_name=full_name, email=email, role=role)
        user.set_password(password)

        db.session.add(user)
        db.session.commit()

        # Initialize blank profile
        profile = UserProfile(user_id=user.id)
        db.session.add(profile)
        db.session.commit()

        token = create_access_token(identity=str(user.id), additional_claims={'role': user.role, 'email': user.email})
        return {'user': user.to_dict(), 'access_token': token}, None

    @classmethod
    def login(cls, email, password):
        email = (email or '').strip().lower()
        if not email or not password:
            return None, "Email and password are required."

        user = User.query.filter_by(email=email).first()
        if not user or not user.check_password(password):
            return None, "Invalid email or password."

        token = create_access_token(identity=str(user.id), additional_claims={'role': user.role, 'email': user.email})
        return {'user': user.to_dict(), 'access_token': token}, None

    @classmethod
    def get_current_user(cls, user_id):
        user = db.session.get(User, int(user_id)) if user_id else None
        if not user:
            return None, "User not found."
        return user, None

    @classmethod
    def reset_password(cls, email, new_password):
        email = (email or '').strip().lower()
        if not email or not new_password:
            return False, "Email and new password are required."
        if len(new_password) < 6:
            return False, "New password must be at least 6 characters long."

        user = User.query.filter_by(email=email).first()
        if not user:
            return False, "No user found with that email address."

        user.set_password(new_password)
        db.session.commit()
        return True, "Password has been successfully reset."
