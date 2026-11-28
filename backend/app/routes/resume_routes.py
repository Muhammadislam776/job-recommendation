import os
import uuid
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from ..models import db, User, UserProfile, UserSkill
from ..services.resume_parser import ResumeParser
from ml.data_preprocessing import normalize_skill

resume_bp = Blueprint('resume', __name__, url_prefix='/api/resume')

@resume_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_resume():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    if 'file' not in request.files:
        return jsonify({'success': False, 'message': 'No file uploaded.'}), 400

    file = request.files['file']
    if not file or file.filename == '':
        return jsonify({'success': False, 'message': 'No file selected.'}), 400

    if not ResumeParser.allowed_file(file.filename):
        return jsonify({'success': False, 'message': 'Invalid file format. Only PDF files are allowed.'}), 400

    # Ensure uploads directory
    upload_dir = current_app.config['UPLOAD_FOLDER']
    os.makedirs(upload_dir, exist_ok=True)

    # Secure unique filename
    original_name = secure_filename(file.filename)
    unique_name = f"resume_{user.id}_{uuid.uuid4().hex[:8]}_{original_name}"
    file_path = os.path.join(upload_dir, unique_name)
    file.save(file_path)

    # Extract & Parse resume contents
    try:
        parsed_data = ResumeParser.parse_resume(file_path)
    except Exception as e:
        return jsonify({'success': False, 'message': f"Resume parsing failed: {str(e)}"}), 422

    # Update profile resume_path
    profile = user.profile
    if not profile:
        profile = UserProfile(user_id=user.id)
        db.session.add(profile)
    profile.resume_path = unique_name
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Resume uploaded and analyzed successfully.',
        'data': {
            'filename': unique_name,
            'parsed': parsed_data
        }
    }), 200


@resume_bp.route('/apply-to-profile', methods=['POST'])
@jwt_required()
def apply_to_profile():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    data = request.get_json() or {}
    profile = user.profile
    if not profile:
        profile = UserProfile(user_id=user.id)
        db.session.add(profile)

    if 'education' in data:
        profile.education = data['education']
    if 'degree' in data:
        profile.degree = data['degree']
    if 'university' in data:
        profile.university = data['university']
    if 'experience' in data:
        profile.experience = data['experience']
    if 'certifications' in data:
        profile.certifications = data['certifications']
    if 'projects' in data:
        profile.projects = data['projects']

    # Update skills
    skills_list = data.get('skills', [])
    if isinstance(skills_list, list):
        norm_skills = [normalize_skill(s) for s in skills_list if s]
        profile.technical_skills = ", ".join(norm_skills)
        
        # Sync UserSkills
        UserSkill.query.filter_by(user_id=user.id).delete()
        for s in set(norm_skills):
            db.session.add(UserSkill(user_id=user.id, skill_name=s, skill_type='technical'))

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Resume data successfully synchronized with your profile.',
        'data': profile.to_dict()
    }), 200
