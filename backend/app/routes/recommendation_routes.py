from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models import db, User, Job, Recommendation
from ml.recommendation_engine import JobRecommendationEngine

recommendation_bp = Blueprint('recommendations', __name__, url_prefix='/api/recommendations')

# Shared singleton recommendation engine
rec_engine = None

def get_engine():
    global rec_engine
    if rec_engine is None:
        rec_engine = JobRecommendationEngine()
    return rec_engine

@recommendation_bp.route('', methods=['GET'])
@jwt_required()
def get_recommendations():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id else None
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    category = request.args.get('category')
    location = request.args.get('location')
    search = request.args.get('search')
    top_n = int(request.args.get('top_n', 15))

    profile_dict = user.profile.to_dict() if user.profile else {}
    # Combine with skills table
    skills = [s.skill_name for s in user.skills]
    if skills:
        profile_dict['technical_skills'] = skills

    engine = get_engine()
    recommendations = engine.recommend_jobs_for_profile(
        profile_data=profile_dict,
        category=category,
        location=location,
        search_query=search,
        top_n=top_n
    )

    # Persist or update top 10 in recommendations table
    for r in recommendations[:10]:
        job = Job.query.filter_by(title=r['title'], company=r['company']).first()
        if job:
            existing = Recommendation.query.filter_by(user_id=user.id, job_id=job.id).first()
            if existing:
                existing.match_score = r['match_percentage']
            else:
                db.session.add(Recommendation(user_id=user.id, job_id=job.id, match_score=r['match_percentage']))
    db.session.commit()

    # Also resolve job_id for frontend direct links
    for r in recommendations:
        j = Job.query.filter_by(title=r['title'], company=r['company']).first()
        r['job_id'] = j.id if j else None

    return jsonify({
        'success': True,
        'data': {
            'recommendations': recommendations,
            'user_profile_summary': {
                'skills_count': len(skills),
                'degree': profile_dict.get('degree', 'Not set'),
                'category': profile_dict.get('preferred_category', 'All Categories')
            },
            'ml_disclaimer': 'Match percentages represent Scikit-learn TF-IDF vector cosine similarity and required skill overlap. They reflect profile-to-job feature alignment, not guaranteed hiring probability.'
        }
    }), 200


@recommendation_bp.route('/generate', methods=['POST'])
@jwt_required()
def force_generate():
    return get_recommendations()
