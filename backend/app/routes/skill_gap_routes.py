import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models import db, User, Job, SkillGap
from ml.skill_gap_analyzer import SkillGapAnalyzer
from ml.data_preprocessing import normalize_skill

skill_gap_bp = Blueprint('skill_gap', __name__, url_prefix='/api/skill-gap')

@skill_gap_bp.route('/analyze', methods=['POST'])
@jwt_required()
def analyze_skill_gap():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    data = request.get_json() or {}
    job_id = data.get('job_id')
    if not job_id:
        return jsonify({'success': False, 'message': 'job_id is required.'}), 400

    job = db.session.get(Job, int(job_id))
    if not job:
        return jsonify({'success': False, 'message': 'Job not found.'}), 404

    # User's skills
    user_skills = [s.skill_name for s in user.skills]
    if not user_skills and user.profile and user.profile.technical_skills:
        user_skills = [s.strip() for s in user.profile.technical_skills.split(',') if s.strip()]

    job_skills = job.get_skills_list()
    gap_result = SkillGapAnalyzer.analyze_skill_gap(user_skills, job_skills)

    # Save to SkillGap table
    existing = SkillGap.query.filter_by(user_id=user.id, job_id=job.id).first()
    if existing:
        existing.matched_skills = json.dumps(gap_result['matched_skills'])
        existing.missing_skills = json.dumps(gap_result['missing_skills'])
        existing.skill_match_percentage = gap_result['skill_match_percentage']
    else:
        new_gap = SkillGap(
            user_id=user.id,
            job_id=job.id,
            matched_skills=json.dumps(gap_result['matched_skills']),
            missing_skills=json.dumps(gap_result['missing_skills']),
            skill_match_percentage=gap_result['skill_match_percentage']
        )
        db.session.add(new_gap)
    db.session.commit()

    # Generate Learning Roadmap for missing skills
    roadmap = SkillGapAnalyzer.generate_learning_roadmap(gap_result['missing_skills'])

    return jsonify({
        'success': True,
        'data': {
            'job': job.to_dict(),
            'gap_analysis': gap_result,
            'learning_roadmap': roadmap,
            'user_skills': [s.title() for s in user_skills]
        }
    }), 200


@skill_gap_bp.route('/<int:job_id>', methods=['GET'])
@jwt_required()
def get_gap_for_job(job_id):
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    job = db.session.get(Job, job_id)
    if not job:
        return jsonify({'success': False, 'message': 'Job not found.'}), 404

    user_skills = [s.skill_name for s in user.skills]
    if not user_skills and user.profile and user.profile.technical_skills:
        user_skills = [s.strip() for s in user.profile.technical_skills.split(',') if s.strip()]

    job_skills = job.get_skills_list()
    gap_result = SkillGapAnalyzer.analyze_skill_gap(user_skills, job_skills)
    roadmap = SkillGapAnalyzer.generate_learning_roadmap(gap_result['missing_skills'])

    return jsonify({
        'success': True,
        'data': {
            'job': job.to_dict(),
            'gap_analysis': gap_result,
            'learning_roadmap': roadmap,
            'user_skills': [s.title() for s in user_skills]
        }
    }), 200
