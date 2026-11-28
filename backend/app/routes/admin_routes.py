import os
from collections import Counter
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt
from werkzeug.utils import secure_filename
from ..models import db, User, Job, Recommendation, UserSkill
import sys
# Ensure parent directory is in path for dataset import
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..')))
from ml.train_model import train_and_save_model, evaluate_skill_extraction, evaluate_recommendations_top_k, MODEL_PATH
from ml.data_preprocessing import normalize_skill
try:
    from dataset.import_csv import import_jobs_from_csv
except ImportError:
    from ...dataset.import_csv import import_jobs_from_csv
import joblib

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

def admin_required():
    claims = get_jwt()
    if claims.get('role') != 'admin':
        return False
    return True

@admin_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_admin_dashboard():
    if not admin_required():
        return jsonify({'success': False, 'message': 'Admin privilege required.'}), 403

    total_users = User.query.count()
    total_jobs = Job.query.count()
    total_recommendations = Recommendation.query.count()

    # Jobs by Category
    category_counts = db.session.query(Job.category, db.func.count(Job.id)).group_by(Job.category).all()
    categories_chart = [{'name': cat, 'value': count} for cat, count in category_counts]

    # Top Required Skills across all jobs
    jobs = Job.query.all()
    all_skills = []
    for j in jobs:
        for s in j.get_skills_list():
            all_skills.append(normalize_skill(s).title())
    skill_counts = Counter(all_skills).most_common(10)
    skills_chart = [{'skill': s[0], 'count': s[1]} for s in skill_counts]

    # Recent users
    recent_users = User.query.order_by(User.created_at.desc()).limit(8).all()

    return jsonify({
        'success': True,
        'data': {
            'stats': {
                'total_users': total_users,
                'total_jobs': total_jobs,
                'total_recommendations': total_recommendations,
                'categories_count': len(category_counts)
            },
            'categories_chart': categories_chart,
            'skills_chart': skills_chart,
            'recent_users': [u.to_dict() for u in recent_users]
        }
    }), 200


@admin_bp.route('/users', methods=['GET'])
@jwt_required()
def list_users():
    if not admin_required():
        return jsonify({'success': False, 'message': 'Admin privilege required.'}), 403

    users = User.query.order_by(User.id.desc()).all()
    return jsonify({
        'success': True,
        'data': [u.to_dict() for u in users]
    }), 200


@admin_bp.route('/users/<int:user_id>/role', methods=['PUT'])
@jwt_required()
def update_user_role(user_id):
    if not admin_required():
        return jsonify({'success': False, 'message': 'Admin privilege required.'}), 403

    user = db.session.get(User, user_id)
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    data = request.get_json() or {}
    new_role = data.get('role')
    if new_role not in ['admin', 'job_seeker']:
        return jsonify({'success': False, 'message': "Role must be 'admin' or 'job_seeker'."}), 400

    user.role = new_role
    db.session.commit()

    return jsonify({
        'success': True,
        'message': f"User role updated to '{new_role}'.",
        'data': user.to_dict()
    }), 200


@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    if not admin_required():
        return jsonify({'success': False, 'message': 'Admin privilege required.'}), 403

    user = db.session.get(User, user_id)
    if not user:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

    db.session.delete(user)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'User deleted successfully.'
    }), 200


@admin_bp.route('/dataset/import', methods=['POST'])
@jwt_required()
def import_dataset():
    if not admin_required():
        return jsonify({'success': False, 'message': 'Admin privilege required.'}), 403

    clear_existing = request.form.get('clear', 'false').lower() == 'true'

    # Check if a custom CSV file was uploaded
    if 'file' in request.files:
        file = request.files['file']
        if file.filename != '':
            filename = secure_filename(file.filename)
            upload_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            file.save(upload_path)
            target_csv = upload_path
        else:
            target_csv = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', 'dataset', 'jobs.csv'))
    else:
        target_csv = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', 'dataset', 'jobs.csv'))

    success = import_jobs_from_csv(target_csv, clear_existing=clear_existing)
    if not success:
        return jsonify({'success': False, 'message': 'Dataset import failed.'}), 500

    # Retrain TF-IDF model on new data
    try:
        train_and_save_model(target_csv)
    except Exception as e:
        print(f"Warning during model retraining: {e}")

    return jsonify({
        'success': True,
        'message': 'Dataset successfully imported and Machine Learning recommendation engine retrained.',
        'total_jobs_in_db': Job.query.count()
    }), 200


@admin_bp.route('/ml-metrics', methods=['GET'])
@jwt_required()
def get_ml_metrics():
    if not admin_required():
        return jsonify({'success': False, 'message': 'Admin privilege required.'}), 403

    # Load artifacts and compute real evaluation metrics
    try:
        artifacts = joblib.load(MODEL_PATH)
    except Exception:
        artifacts = train_and_save_model()

    skill_eval = evaluate_skill_extraction()
    top_k_eval = evaluate_recommendations_top_k(artifacts, k=5)

    return jsonify({
        'success': True,
        'data': {
            'skill_extraction': skill_eval,
            'recommendation_ranking': top_k_eval,
            'vocabulary_size': len(artifacts.get('feature_names', [])),
            'dataset_size': len(artifacts.get('df', []))
        }
    }), 200
