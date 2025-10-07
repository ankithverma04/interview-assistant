from flask import Blueprint, request, jsonify
from flask_login import login_user, logout_user, current_user, login_required
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, User, OtpCode
from datetime import datetime, timedelta
import random

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Check if user exists
    if User.query.filter_by(username=data.get('username')).first():
        return jsonify({'message': 'Username already exists'}), 400
    
    if User.query.filter_by(email=data.get('email')).first():
        return jsonify({'message': 'Email already exists'}), 400
    
    # Create user
    hashed_password = generate_password_hash(data.get('password'))
    new_user = User(
        username=data.get('username'),
        email=data.get('email'),
        password=hashed_password,
        is_verified=False
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    # Generate OTP
    code = str(random.randint(100000, 999999))
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    
    otp = OtpCode(
        email=new_user.email,
        code=code,
        expires_at=expires_at
    )
    
    db.session.add(otp)
    db.session.commit()
    
    # TODO: Send OTP email (using Flask-Mail)
    print(f"OTP for {new_user.email}: {code}")
    
    return jsonify({
        'message': 'Registration successful. Please verify your email.',
        'userId': new_user.id,
        'email': new_user.email
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username_or_email = data.get('username')
    password = data.get('password')
    
    # Find user by username or email
    user = User.query.filter(
        (User.username == username_or_email) | (User.email == username_or_email)
    ).first()
    
    if not user or not check_password_hash(user.password, password):
        return jsonify({'message': 'Invalid credentials'}), 401
    
    if not user.is_verified:
        return jsonify({'message': 'Please verify your email first'}), 403
    
    login_user(user)
    return jsonify(user.to_dict()), 200

@auth_bp.route('/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return '', 200

@auth_bp.route('/user', methods=['GET'])
def get_user():
    if current_user.is_authenticated:
        return jsonify(current_user.to_dict()), 200
    return '', 401

@auth_bp.route('/verify-otp', methods=['POST'])
def verify_otp():
    data = request.get_json()
    email = data.get('email')
    code = data.get('code')
    
    # Find valid OTP
    otp = OtpCode.query.filter_by(
        email=email,
        code=code
    ).filter(OtpCode.expires_at > datetime.utcnow()).first()
    
    if not otp:
        return jsonify({'message': 'Invalid or expired OTP'}), 400
    
    # Find and verify user
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'message': 'User not found'}), 404
    
    user.is_verified = True
    db.session.delete(otp)
    db.session.commit()
    
    # Log the user in
    login_user(user)
    
    return jsonify({
        'message': 'Email verified successfully',
        'user': user.to_dict()
    }), 200

@auth_bp.route('/resend-otp', methods=['POST'])
def resend_otp():
    data = request.get_json()
    email = data.get('email')
    
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'message': 'User not found'}), 404
    
    if user.is_verified:
        return jsonify({'message': 'User already verified'}), 400
    
    # Generate new OTP
    code = str(random.randint(100000, 999999))
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    
    # Delete old OTPs
    OtpCode.query.filter_by(email=email).delete()
    
    otp = OtpCode(
        email=email,
        code=code,
        expires_at=expires_at
    )
    
    db.session.add(otp)
    db.session.commit()
    
    # TODO: Send OTP email
    print(f"New OTP for {email}: {code}")
    
    return jsonify({'message': 'OTP resent successfully'}), 200
