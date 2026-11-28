from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from ..models import db, Job, SavedJob, User
from ml.data_preprocessing import normalize_skill

job_bp = Blueprint('jobs', __name__, url_prefix='/api/jobs')

@job_bp.route('', methods=['GET'])
def get_jobs():
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 12))
    category = request.args.get('category', '').strip()
    location = request.args.get('location', '').strip()
    search = request.args.get('search', '').strip()
    experience = request.args.get('experience', '').strip()

    query = Job.query

    if category and category.lower() != 'all':
        query = query.filter(Job.category.ilike(f"%{category}%"))

    if location and location.lower() != 'all':
        query = query.filter(Job.location.ilike(f"%{location}%"))

    if experience and experience.lower() != 'all':
        query = query.filter(Job.experience.ilike(f"%{experience}%"))

    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            db.or_(
                Job.title.ilike(search_filter),
                Job.company.ilike(search_filter),
                Job.description.ilike(search_filter),
                Job.required_skills.ilike(search_filter)
            )
        )

    total_jobs = query.count()
    jobs = query.order_by(Job.id.desc()).offset((page - 1) * limit).limit(limit).all()

    # Get distinct categories and locations for filter dropdowns
    categories = [c[0] for c in db.session.query(Job.category).distinct().all() if c[0]]
    locations = [l[0] for l in db.session.query(Job.location).distinct().all() if l[0]]

    return jsonify({
        'success': True,
        'data': {
            'jobs': [j.to_dict() for j in jobs],
            'pagination': {
                'total': total_jobs,
                'page': page,
                'limit': limit,
                'total_pages': max(1, (total_jobs + limit - 1) // limit)
            },
            'filters': {
                'categories': sorted(categories),
                'locations': sorted(locations)
            }
        }
    }), 200


@job_bp.route('/<int:job_id>', methods=['GET'])
def get_job_by_id(job_id):
    job = db.session.get(Job, job_id)
    if not job:
        return jsonify({'success': False, 'message': 'Job not found.'}), 404

    return jsonify({
        'success': True,
        'data': job.to_dict()
    }), 200


@job_bp.route('', methods=['POST'])
@jwt_required()
def create_job():
    claims = get_jwt()
    if claims.get('role') != 'admin':
        return jsonify({'success': False, 'message': 'Admin privilege required.'}), 403

    data = request.get_json() or {}
    title = data.get('title', '').strip()
    company = data.get('company', '').strip()
    description = data.get('description', '').strip()
    category = data.get('category', '').strip()
    location = data.get('location', '').strip()

    if not (title and company and description and category and location):
        return jsonify({'success': False, 'message': 'Title, company, description, category, and location are required.'}), 400

    skills = data.get('required_skills', [])
    if isinstance(skills, list):
        skills_str = ", ".join([normalize_skill(s) for s in skills if s])
    else:
        skills_str = str(skills)

    job = Job(
        title=title,
        company=company,
        description=description,
        required_skills=skills_str,
        category=category,
        location=location,
        experience=data.get('experience', 'Not specified'),
        employment_type=data.get('employment_type', 'Full-time'),
        salary=data.get('salary', 'Competitive')
    )
    db.session.add(job)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Job created successfully.',
        'data': job.to_dict()
    }), 201


@job_bp.route('/<int:job_id>', methods=['PUT'])
@jwt_required()
def update_job(job_id):
    claims = get_jwt()
    if claims.get('role') != 'admin':
        return jsonify({'success': False, 'message': 'Admin privilege required.'}), 403

    job = db.session.get(Job, job_id)
    if not job:
        return jsonify({'success': False, 'message': 'Job not found.'}), 404

    data = request.get_json() or {}
    job.title = data.get('title', job.title)
    job.company = data.get('company', job.company)
    job.description = data.get('description', job.description)
    job.category = data.get('category', job.category)
    job.location = data.get('location', job.location)
    job.experience = data.get('experience', job.experience)
    job.employment_type = data.get('employment_type', job.employment_type)
    job.salary = data.get('salary', job.salary)

    if 'required_skills' in data:
        skills = data['required_skills']
        if isinstance(skills, list):
            job.required_skills = ", ".join([normalize_skill(s) for s in skills if s])
        else:
            job.required_skills = str(skills)

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Job updated successfully.',
        'data': job.to_dict()
    }), 200


@job_bp.route('/<int:job_id>', methods=['DELETE'])
@jwt_required()
def delete_job(job_id):
    claims = get_jwt()
    if claims.get('role') != 'admin':
        return jsonify({'success': False, 'message': 'Admin privilege required.'}), 403

    job = db.session.get(Job, job_id)
    if not job:
        return jsonify({'success': False, 'message': 'Job not found.'}), 404

    db.session.delete(job)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Job deleted successfully.'
    }), 200


@job_bp.route('/<int:job_id>/save', methods=['POST'])
@jwt_required()
def toggle_save_job(job_id):
    user_id = get_jwt_identity()
    job = db.session.get(Job, job_id)
    if not job:
        return jsonify({'success': False, 'message': 'Job not found.'}), 404

    existing = SavedJob.query.filter_by(user_id=user_id, job_id=job_id).first()
    if existing:
        db.session.delete(existing)
        db.session.commit()
        return jsonify({'success': True, 'saved': False, 'message': 'Job removed from saved list.'}), 200
    else:
        saved = SavedJob(user_id=user_id, job_id=job_id)
        db.session.add(saved)
        db.session.commit()
        return jsonify({'success': True, 'saved': True, 'message': 'Job saved to your bookmarks.'}), 201


@job_bp.route('/saved', methods=['GET'])
@jwt_required()
def get_saved_jobs():
    user_id = get_jwt_identity()
    saved = SavedJob.query.filter_by(user_id=user_id).order_by(SavedJob.created_at.desc()).all()
    return jsonify({
        'success': True,
        'data': [s.to_dict() for s in saved]
    }), 200
