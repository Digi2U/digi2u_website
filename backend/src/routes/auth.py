from flask import Blueprint, request, jsonify, session
from flask_cors import cross_origin
from src.models.member import db, Member
from datetime import datetime, timedelta
import jwt
import os
import re

auth_bp = Blueprint('auth', __name__)

# JWT configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_EXPIRATION_HOURS = 24

def validate_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_password(password):
    """Validate password strength"""
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter"
    if not re.search(r'[a-z]', password):
        return False, "Password must contain at least one lowercase letter"
    if not re.search(r'\d', password):
        return False, "Password must contain at least one number"
    return True, "Password is valid"

def generate_jwt_token(member_id):
    """Generate JWT token for authenticated user"""
    payload = {
        'member_id': member_id,
        'exp': datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS),
        'iat': datetime.utcnow()
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

def verify_jwt_token(token):
    """Verify and decode JWT token"""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        return payload['member_id']
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

@auth_bp.route('/register', methods=['POST'])
@cross_origin()
def register():
    """Register a new member"""
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['email', 'password', 'first_name', 'last_name']
    if not data or not all(k in data for k in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    # Validate email format
    if not validate_email(data['email']):
        return jsonify({'error': 'Invalid email format'}), 400
    
    # Check if email already exists
    existing_member = Member.query.filter_by(email=data['email'].lower()).first()
    if existing_member:
        return jsonify({'error': 'Email already registered'}), 409
    
    # Validate password strength
    is_valid, message = validate_password(data['password'])
    if not is_valid:
        return jsonify({'error': message}), 400
    
    try:
        # Create new member
        member = Member(
            email=data['email'].lower(),
            password=data['password'],
            first_name=data['first_name'].strip(),
            last_name=data['last_name'].strip(),
            bio=data.get('bio', ''),
            location=data.get('location', ''),
            phone=data.get('phone', ''),
            expertise_areas=data.get('expertise_areas', ''),
            teaching_experience=data.get('teaching_experience', ''),
            qualifications=data.get('qualifications', '')
        )
        
        db.session.add(member)
        db.session.commit()
        
        # Generate JWT token
        token = generate_jwt_token(member.id)
        
        return jsonify({
            'message': 'Registration successful',
            'member': member.to_dict(),
            'token': token
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Registration failed'}), 500

@auth_bp.route('/login', methods=['POST'])
@cross_origin()
def login():
    """Authenticate member login"""
    data = request.get_json()
    
    if not data or not all(k in data for k in ['email', 'password']):
        return jsonify({'error': 'Email and password required'}), 400
    
    # Find member by email
    member = Member.query.filter_by(email=data['email'].lower()).first()
    
    if not member or not member.check_password(data['password']):
        return jsonify({'error': 'Invalid email or password'}), 401
    
    if member.status != 'active':
        return jsonify({'error': 'Account is not active'}), 403
    
    # Update last login
    member.update_last_login()
    
    # Generate JWT token
    token = generate_jwt_token(member.id)
    
    return jsonify({
        'message': 'Login successful',
        'member': member.to_dict(),
        'token': token
    })

@auth_bp.route('/logout', methods=['POST'])
@cross_origin()
def logout():
    """Logout member (client-side token removal)"""
    return jsonify({'message': 'Logout successful'})

@auth_bp.route('/profile', methods=['GET'])
@cross_origin()
def get_profile():
    """Get current member profile"""
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return jsonify({'error': 'Authorization token required'}), 401
    
    token = auth_header.split(' ')[1]
    member_id = verify_jwt_token(token)
    
    if not member_id:
        return jsonify({'error': 'Invalid or expired token'}), 401
    
    member = Member.query.get(member_id)
    if not member:
        return jsonify({'error': 'Member not found'}), 404
    
    return jsonify({
        'member': member.to_dict(include_sensitive=True)
    })

@auth_bp.route('/profile', methods=['PUT'])
@cross_origin()
def update_profile():
    """Update member profile"""
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return jsonify({'error': 'Authorization token required'}), 401
    
    token = auth_header.split(' ')[1]
    member_id = verify_jwt_token(token)
    
    if not member_id:
        return jsonify({'error': 'Invalid or expired token'}), 401
    
    member = Member.query.get(member_id)
    if not member:
        return jsonify({'error': 'Member not found'}), 404
    
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    try:
        # Update allowed fields
        updatable_fields = [
            'first_name', 'last_name', 'bio', 'location', 'phone',
            'expertise_areas', 'teaching_experience', 'qualifications', 'social_links'
        ]
        
        for field in updatable_fields:
            if field in data:
                setattr(member, field, data[field])
        
        member.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Profile updated successfully',
            'member': member.to_dict(include_sensitive=True)
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Profile update failed'}), 500

@auth_bp.route('/change-password', methods=['POST'])
@cross_origin()
def change_password():
    """Change member password"""
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return jsonify({'error': 'Authorization token required'}), 401
    
    token = auth_header.split(' ')[1]
    member_id = verify_jwt_token(token)
    
    if not member_id:
        return jsonify({'error': 'Invalid or expired token'}), 401
    
    member = Member.query.get(member_id)
    if not member:
        return jsonify({'error': 'Member not found'}), 404
    
    data = request.get_json()
    if not data or not all(k in data for k in ['current_password', 'new_password']):
        return jsonify({'error': 'Current password and new password required'}), 400
    
    # Verify current password
    if not member.check_password(data['current_password']):
        return jsonify({'error': 'Current password is incorrect'}), 401
    
    # Validate new password
    is_valid, message = validate_password(data['new_password'])
    if not is_valid:
        return jsonify({'error': message}), 400
    
    try:
        member.set_password(data['new_password'])
        member.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({'message': 'Password changed successfully'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Password change failed'}), 500

@auth_bp.route('/verify-token', methods=['POST'])
@cross_origin()
def verify_token():
    """Verify if token is valid"""
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return jsonify({'valid': False, 'error': 'No token provided'}), 401
    
    token = auth_header.split(' ')[1]
    member_id = verify_jwt_token(token)
    
    if not member_id:
        return jsonify({'valid': False, 'error': 'Invalid or expired token'}), 401
    
    member = Member.query.get(member_id)
    if not member or member.status != 'active':
        return jsonify({'valid': False, 'error': 'Member not found or inactive'}), 401
    
    return jsonify({
        'valid': True,
        'member': member.to_dict()
    })

@auth_bp.route('/members', methods=['GET'])
@cross_origin()
def get_members():
    """Get list of members (for admin or public directory)"""
    # Optional: Add authentication check for admin access
    
    # Get query parameters
    role = request.args.get('role')
    search = request.args.get('search')
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 20))
    
    # Build query
    query = Member.query.filter_by(status='active')
    
    if role:
        query = query.filter_by(role=role)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            db.or_(
                Member.first_name.ilike(search_term),
                Member.last_name.ilike(search_term),
                Member.email.ilike(search_term),
                Member.expertise_areas.ilike(search_term)
            )
        )
    
    # Paginate results
    members = query.paginate(
        page=page, 
        per_page=per_page, 
        error_out=False
    )
    
    return jsonify({
        'members': [member.to_dict() for member in members.items],
        'total': members.total,
        'pages': members.pages,
        'current_page': page,
        'per_page': per_page
    })

@auth_bp.route('/members/<member_id>', methods=['GET'])
@cross_origin()
def get_member_by_id(member_id):
    """Get specific member by ID"""
    member = Member.query.get(member_id)
    
    if not member or member.status != 'active':
        return jsonify({'error': 'Member not found'}), 404
    
    return jsonify({
        'member': member.to_dict()
    })

@auth_bp.route('/instructors', methods=['GET'])
@cross_origin()
def get_instructors():
    """Get list of instructors"""
    instructors = Member.query.filter(
        Member.role.in_(['instructor', 'admin']),
        Member.status == 'active'
    ).all()
    
    return jsonify({
        'instructors': [instructor.to_dict() for instructor in instructors]
    })

