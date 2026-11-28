from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models import db, User, UserProfile, UserSkill
from ml.data_preprocessing import normalize_skill

profile_bp = Blueprint('profile', __name__, url_prefix='/api/profile')

@profile_bp.route('', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    profile = user.profile
    if not profile:
        profile = UserProfile(user_id=user.id)
        db.session.add(profile)
        db.session.commit()

    skills = [s.to_dict() for s in user.skills]
    
    # Calculate profile completion percentage
    fields = [
        user.full_name, user.email, profile.education, profile.degree,
        profile.university, profile.experience, profile.technical_skills,
        profile.preferred_category, profile.preferred_location
    ]
    filled = sum(1 for f in fields if f and str(f).strip())
    completion_percentage = int((filled / len(fields)) * 100)

    return jsonify({
        'success': True,
        'data': {
            'user': user.to_dict(),
            'profile': profile.to_dict(),
            'skills': skills,
            'completion_percentage': completion_percentage
        }
    }), 200


@profile_bp.route('', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    data = request.get_json() or {}
    
    # Update user basic info
    if 'full_name' in data and data['full_name'].strip():
        user.full_name = data['full_name'].strip()

    profile = user.profile
    if not profile:
        profile = UserProfile(user_id=user.id)
        db.session.add(profile)

    profile.education = data.get('education', profile.education)
    profile.degree = data.get('degree', profile.degree)
    profile.university = data.get('university', profile.university)
    profile.experience = data.get('experience', profile.experience)
    profile.preferred_location = data.get('preferred_location', profile.preferred_location)
    profile.preferred_category = data.get('preferred_category', profile.preferred_category)
    profile.certifications = data.get('certifications', profile.certifications)
    profile.projects = data.get('projects', profile.projects)

    # Technical skills can be passed as a list or comma string
    if 'technical_skills' in data:
        skills_val = data['technical_skills']
        if isinstance(skills_val, list):
            profile.technical_skills = ", ".join([normalize_skill(s) for s in skills_val if s])
        elif isinstance(skills_val, str):
            profile.technical_skills = ", ".join([normalize_skill(s) for s in skills_val.split(',') if s.strip()])

    if 'soft_skills' in data:
        soft_val = data['soft_skills']
        if isinstance(soft_val, list):
            profile.soft_skills = ", ".join([s.strip() for s in soft_val if s])
        elif isinstance(soft_val, str):
            profile.soft_skills = data['soft_skills'].strip()

    # Sync UserSkill table
    if profile.technical_skills:
        current_skills = {normalize_skill(s.strip()) for s in profile.technical_skills.split(',') if s.strip()}
        # Delete old skills
        UserSkill.query.filter_by(user_id=user.id, skill_type='technical').delete()
        for s in current_skills:
            db.session.add(UserSkill(user_id=user.id, skill_name=s, skill_type='technical'))

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Profile updated successfully.',
        'data': profile.to_dict()
    }), 200


@profile_bp.route('/skills', methods=['POST'])
@jwt_required()
def add_skill():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    data = request.get_json() or {}
    skill_name = data.get('skill_name', '').strip()
    skill_type = data.get('skill_type', 'technical')

    if not skill_name:
        return jsonify({'success': False, 'message': 'Skill name is required.'}), 400

    norm_skill = normalize_skill(skill_name)
    existing = UserSkill.query.filter_by(user_id=user.id, skill_name=norm_skill).first()
    if existing:
        return jsonify({'success': False, 'message': 'Skill already in your profile.'}), 400

    new_skill = UserSkill(user_id=user.id, skill_name=norm_skill, skill_type=skill_type)
    db.session.add(new_skill)

    # Sync into profile.technical_skills string
    profile = user.profile
    if profile:
        existing_skills = [s.strip() for s in (profile.technical_skills or '').split(',') if s.strip()]
        if norm_skill not in existing_skills:
            existing_skills.append(norm_skill)
            profile.technical_skills = ", ".join(existing_skills)

    db.session.commit()

    return jsonify({
        'success': True,
        'message': f"Skill '{norm_skill}' added successfully.",
        'data': new_skill.to_dict()
    }), 201


@profile_bp.route('/skills/<string:skill_name>', methods=['DELETE'])
@jwt_required()
def remove_skill(skill_name):
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    norm_skill = normalize_skill(skill_name)
    skill = UserSkill.query.filter_by(user_id=user.id, skill_name=norm_skill).first()
    if skill:
        db.session.delete(skill)

    # Update profile technical_skills
    profile = user.profile
    if profile and profile.technical_skills:
        skills = [s.strip() for s in profile.technical_skills.split(',') if s.strip() and s.strip() != norm_skill]
        profile.technical_skills = ", ".join(skills)

    db.session.commit()

    return jsonify({
        'success': True,
        'message': f"Skill '{norm_skill}' removed from profile."
    }), 200
