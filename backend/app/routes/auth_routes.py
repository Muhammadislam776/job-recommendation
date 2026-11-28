from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..services.auth_service import AuthService

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    full_name = data.get('full_name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'job_seeker')

    result, err = AuthService.register(full_name, email, password, role)
    if err:
        return jsonify({'success': False, 'message': err}), 400

    return jsonify({
        'success': True,
        'message': 'Registration successful.',
        'data': result
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')

    result, err = AuthService.login(email, password)
    if err:
        return jsonify({'success': False, 'message': err}), 401

    return jsonify({
        'success': True,
        'message': 'Login successful.',
        'data': result
    }), 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    user, err = AuthService.get_current_user(user_id)
    if err:
        return jsonify({'success': False, 'message': err}), 404

    return jsonify({
        'success': True,
        'data': {
            'user': user.to_dict(),
            'profile': user.profile.to_dict() if user.profile else None
        }
    }), 200


@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json() or {}
    email = data.get('email')
    new_password = data.get('new_password')

    success, message = AuthService.reset_password(email, new_password)
    if not success:
        return jsonify({'success': False, 'message': message}), 400

    return jsonify({
        'success': True,
        'message': message
    }), 200


@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    # In standard JWT, client discards token; response confirms invalidation
    return jsonify({
        'success': True,
        'message': 'Successfully logged out.'
    }), 200
