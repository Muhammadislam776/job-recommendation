from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models import db, User
from ml.skill_gap_analyzer import SkillGapAnalyzer

career_bp = Blueprint('career', __name__, url_prefix='/api/career')

@career_bp.route('/recommendations', methods=['GET'])
@jwt_required()
def get_career_recommendations():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    user_skills = [s.skill_name for s in user.skills]
    if not user_skills and user.profile and user.profile.technical_skills:
        user_skills = [s.strip() for s in user.profile.technical_skills.split(',') if s.strip()]

    career_recs = SkillGapAnalyzer.recommend_career_paths(user_skills)

    return jsonify({
        'success': True,
        'data': {
            'careers': career_recs,
            'user_skills_evaluated': [s.title() for s in user_skills],
            'total_paths_identified': len(career_recs)
        }
    }), 200
