from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models import db, User, Job
from ml.skill_gap_analyzer import SkillGapAnalyzer

compare_bp = Blueprint('compare', __name__, url_prefix='/api/jobs')

@compare_bp.route('/compare', methods=['POST'])
@jwt_required()
def compare_jobs():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    data = request.get_json() or {}
    job_id_1 = data.get('job_id_1')
    job_id_2 = data.get('job_id_2')

    if not (job_id_1 and job_id_2):
        return jsonify({'success': False, 'message': 'Both job_id_1 and job_id_2 are required for comparison.'}), 400

    job_a = db.session.get(Job, int(job_id_1))
    job_b = db.session.get(Job, int(job_id_2))

    if not (job_a and job_b):
        return jsonify({'success': False, 'message': 'One or both jobs could not be found.'}), 404

    user_skills = [s.skill_name for s in user.skills]
    if not user_skills and user.profile and user.profile.technical_skills:
        user_skills = [s.strip() for s in user.profile.technical_skills.split(',') if s.strip()]

    comparison = SkillGapAnalyzer.compare_two_jobs(job_a.to_dict(), job_b.to_dict(), user_skills)

    return jsonify({
        'success': True,
        'data': comparison
    }), 200
