from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models import db, User, Job, Recommendation, SkillGap
from ml.skill_gap_analyzer import SkillGapAnalyzer
from ml.data_preprocessing import normalize_skill

learning_bp = Blueprint('learning', __name__, url_prefix='/api/learning')

@learning_bp.route('/roadmap', methods=['GET'])
@jwt_required()
def get_user_learning_roadmap():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    user_skills = {normalize_skill(s.skill_name) for s in user.skills}
    if not user_skills and user.profile and user.profile.technical_skills:
        user_skills = {normalize_skill(s.strip()) for s in user.profile.technical_skills.split(',') if s.strip()}

    # Aggregate missing skills across user's top recommended jobs
    top_recs = Recommendation.query.filter_by(user_id=user.id).order_by(Recommendation.match_score.desc()).limit(5).all()
    
    missing_skill_counts = {}
    if top_recs:
        for rec in top_recs:
            if rec.job:
                for req_s in rec.job.get_skills_list():
                    norm_req = normalize_skill(req_s)
                    if norm_req not in user_skills:
                        missing_skill_counts[norm_req] = missing_skill_counts.get(norm_req, 0) + 1
    else:
        # Default top high-demand missing skills in the industry
        general_jobs = Job.query.limit(10).all()
        for j in general_jobs:
            for req_s in j.get_skills_list():
                norm_req = normalize_skill(req_s)
                if norm_req not in user_skills:
                    missing_skill_counts[norm_req] = missing_skill_counts.get(norm_req, 0) + 1

    # Sort missing skills by frequency of demand
    sorted_missing = [s[0] for s in sorted(missing_skill_counts.items(), key=lambda x: x[1], reverse=True)[:8]]
    
    # If no missing skills found (e.g. fresh profile), offer a starter roadmap
    if not sorted_missing:
        sorted_missing = ['python', 'sql', 'machine learning', 'docker', 'react']

    roadmap = SkillGapAnalyzer.generate_learning_roadmap(sorted_missing)

    return jsonify({
        'success': True,
        'data': {
            'roadmap': roadmap,
            'analyzed_skills_count': len(user_skills),
            'high_priority_count': sum(1 for r in roadmap if r['priority'] == 'High')
        }
    }), 200
