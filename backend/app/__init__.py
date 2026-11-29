import os
import sys

# Ensure backend directory is in sys.path so 'app', 'config', and 'ml' can be resolved
BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from flask import Flask, jsonify
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from .models import db
from config import Config

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    app.config['SQLALCHEMY_DATABASE_URI'] = config_class.get_database_uri()

    # Ensure upload directory exists
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    # Initialize extensions
    db.init_app(app)
    jwt = JWTManager(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

    # Register blueprints
    from .routes.auth_routes import auth_bp
    from .routes.profile_routes import profile_bp
    from .routes.resume_routes import resume_bp
    from .routes.job_routes import job_bp
    from .routes.recommendation_routes import recommendation_bp
    from .routes.skill_gap_routes import skill_gap_bp
    from .routes.learning_routes import learning_bp
    from .routes.career_routes import career_bp
    from .routes.compare_routes import compare_bp
    from .routes.admin_routes import admin_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(resume_bp)
    app.register_blueprint(job_bp)
    app.register_blueprint(recommendation_bp)
    app.register_blueprint(skill_gap_bp)
    app.register_blueprint(learning_bp)
    app.register_blueprint(career_bp)
    app.register_blueprint(compare_bp)
    app.register_blueprint(admin_bp)

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'service': 'Smart Job Recommendation & Skill Gap Analyzer API',
            'version': '1.0.0',
            'database': app.config['SQLALCHEMY_DATABASE_URI'].split('://')[0]
        }), 200

    # JWT Error handlers for clear client responses
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({'success': False, 'message': 'The token has expired. Please log in again.'}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({'success': False, 'message': 'Signature verification failed. Invalid token.'}), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({'success': False, 'message': 'Authorization token is required.'}), 401

    # Create tables automatically
    with app.app_context():
        db.create_all()

    return app
