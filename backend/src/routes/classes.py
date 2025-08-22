from flask import Blueprint, request, jsonify
from flask_cors import cross_origin
from src.models.member import db, Member, Class, Enrollment, ClassResource
from src.routes.auth import verify_jwt_token
from datetime import datetime, timedelta
import uuid

classes_bp = Blueprint('classes', __name__)

def get_authenticated_member(request):
    """Get authenticated member from request"""
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return None
    
    token = auth_header.split(' ')[1]
    member_id = verify_jwt_token(token)
    
    if not member_id:
        return None
    
    return Member.query.get(member_id)

@classes_bp.route('/classes', methods=['GET'])
@cross_origin()
def get_classes():
    """Get list of classes with filtering options"""
    # Get query parameters
    program_category = request.args.get('category')
    instructor_id = request.args.get('instructor_id')
    status = request.args.get('status', 'scheduled')
    upcoming_only = request.args.get('upcoming_only', 'true').lower() == 'true'
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 20))
    
    # Build query
    query = Class.query
    
    if program_category:
        query = query.filter_by(program_category=program_category)
    
    if instructor_id:
        query = query.filter_by(instructor_id=instructor_id)
    
    if status:
        query = query.filter_by(status=status)
    
    if upcoming_only:
        query = query.filter(Class.scheduled_date >= datetime.utcnow())
    
    # Order by scheduled date
    query = query.order_by(Class.scheduled_date.asc())
    
    # Paginate results
    classes = query.paginate(
        page=page,
        per_page=per_page,
        error_out=False
    )
    
    return jsonify({
        'classes': [class_obj.to_dict() for class_obj in classes.items],
        'total': classes.total,
        'pages': classes.pages,
        'current_page': page,
        'per_page': per_page
    })

@classes_bp.route('/classes', methods=['POST'])
@cross_origin()
def create_class():
    """Create a new class (instructor only)"""
    member = get_authenticated_member(request)
    if not member:
        return jsonify({'error': 'Authentication required'}), 401
    
    if not member.is_instructor():
        return jsonify({'error': 'Instructor privileges required'}), 403
    
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    # Validate required fields
    required_fields = ['title', 'description', 'program_category', 'scheduled_date']
    if not all(k in data for k in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    try:
        # Parse scheduled date
        scheduled_date = datetime.fromisoformat(data['scheduled_date'].replace('Z', '+00:00'))
        
        # Validate date is in the future
        if scheduled_date <= datetime.utcnow():
            return jsonify({'error': 'Scheduled date must be in the future'}), 400
        
        # Create new class
        new_class = Class(
            title=data['title'].strip(),
            description=data['description'].strip(),
            program_category=data['program_category'],
            instructor_id=member.id,
            scheduled_date=scheduled_date,
            duration_minutes=data.get('duration_minutes', 60),
            timezone=data.get('timezone', 'UTC'),
            max_attendees=data.get('max_attendees', 50),
            prerequisites=data.get('prerequisites', ''),
            learning_objectives=data.get('learning_objectives', ''),
            materials_needed=data.get('materials_needed', ''),
            format_type=data.get('format_type', 'live'),
            is_free=data.get('is_free', True),
            price=data.get('price', 0.0),
            requires_approval=data.get('requires_approval', False)
        )
        
        db.session.add(new_class)
        db.session.commit()
        
        return jsonify({
            'message': 'Class created successfully',
            'class': new_class.to_dict()
        }), 201
        
    except ValueError as e:
        return jsonify({'error': 'Invalid date format'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Class creation failed'}), 500

@classes_bp.route('/classes/<class_id>', methods=['GET'])
@cross_origin()
def get_class(class_id):
    """Get specific class details"""
    class_obj = Class.query.get(class_id)
    
    if not class_obj:
        return jsonify({'error': 'Class not found'}), 404
    
    # Get class resources
    resources = ClassResource.query.filter_by(class_id=class_id).all()
    
    class_data = class_obj.to_dict()
    class_data['resources'] = [resource.to_dict() for resource in resources]
    
    return jsonify({
        'class': class_data
    })

@classes_bp.route('/classes/<class_id>', methods=['PUT'])
@cross_origin()
def update_class(class_id):
    """Update class details (instructor only)"""
    member = get_authenticated_member(request)
    if not member:
        return jsonify({'error': 'Authentication required'}), 401
    
    class_obj = Class.query.get(class_id)
    if not class_obj:
        return jsonify({'error': 'Class not found'}), 404
    
    # Check if member is the instructor or admin
    if class_obj.instructor_id != member.id and not member.is_admin():
        return jsonify({'error': 'Permission denied'}), 403
    
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    try:
        # Update allowed fields
        updatable_fields = [
            'title', 'description', 'scheduled_date', 'duration_minutes',
            'timezone', 'max_attendees', 'prerequisites', 'learning_objectives',
            'materials_needed', 'format_type', 'is_free', 'price', 'status'
        ]
        
        for field in updatable_fields:
            if field in data:
                if field == 'scheduled_date':
                    # Parse and validate date
                    scheduled_date = datetime.fromisoformat(data[field].replace('Z', '+00:00'))
                    if scheduled_date <= datetime.utcnow() and class_obj.status == 'scheduled':
                        return jsonify({'error': 'Scheduled date must be in the future'}), 400
                    setattr(class_obj, field, scheduled_date)
                else:
                    setattr(class_obj, field, data[field])
        
        class_obj.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Class updated successfully',
            'class': class_obj.to_dict()
        })
        
    except ValueError as e:
        return jsonify({'error': 'Invalid date format'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Class update failed'}), 500

@classes_bp.route('/classes/<class_id>', methods=['DELETE'])
@cross_origin()
def delete_class(class_id):
    """Delete class (instructor only)"""
    member = get_authenticated_member(request)
    if not member:
        return jsonify({'error': 'Authentication required'}), 401
    
    class_obj = Class.query.get(class_id)
    if not class_obj:
        return jsonify({'error': 'Class not found'}), 404
    
    # Check if member is the instructor or admin
    if class_obj.instructor_id != member.id and not member.is_admin():
        return jsonify({'error': 'Permission denied'}), 403
    
    try:
        # Delete related enrollments and resources
        Enrollment.query.filter_by(class_id=class_id).delete()
        ClassResource.query.filter_by(class_id=class_id).delete()
        
        db.session.delete(class_obj)
        db.session.commit()
        
        return jsonify({'message': 'Class deleted successfully'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Class deletion failed'}), 500

@classes_bp.route('/classes/<class_id>/enroll', methods=['POST'])
@cross_origin()
def enroll_in_class(class_id):
    """Enroll member in a class"""
    member = get_authenticated_member(request)
    if not member:
        return jsonify({'error': 'Authentication required'}), 401
    
    class_obj = Class.query.get(class_id)
    if not class_obj:
        return jsonify({'error': 'Class not found'}), 404
    
    # Check if class is in the future
    if class_obj.scheduled_date <= datetime.utcnow():
        return jsonify({'error': 'Cannot enroll in past classes'}), 400
    
    # Check if already enrolled
    existing_enrollment = Enrollment.query.filter_by(
        member_id=member.id,
        class_id=class_id
    ).first()
    
    if existing_enrollment:
        return jsonify({'error': 'Already enrolled in this class'}), 409
    
    # Check if class has space
    if not class_obj.has_space_available():
        # Add to waitlist if enabled
        status = 'waitlisted'
    else:
        status = 'enrolled'
    
    try:
        enrollment = Enrollment(
            member_id=member.id,
            class_id=class_id,
            status=status
        )
        
        db.session.add(enrollment)
        db.session.commit()
        
        return jsonify({
            'message': f'Successfully {status} in class',
            'enrollment': enrollment.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Enrollment failed'}), 500

@classes_bp.route('/classes/<class_id>/unenroll', methods=['POST'])
@cross_origin()
def unenroll_from_class(class_id):
    """Unenroll member from a class"""
    member = get_authenticated_member(request)
    if not member:
        return jsonify({'error': 'Authentication required'}), 401
    
    enrollment = Enrollment.query.filter_by(
        member_id=member.id,
        class_id=class_id
    ).first()
    
    if not enrollment:
        return jsonify({'error': 'Not enrolled in this class'}), 404
    
    try:
        db.session.delete(enrollment)
        db.session.commit()
        
        return jsonify({'message': 'Successfully unenrolled from class'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Unenrollment failed'}), 500

@classes_bp.route('/classes/<class_id>/enrollments', methods=['GET'])
@cross_origin()
def get_class_enrollments(class_id):
    """Get enrollments for a class (instructor only)"""
    member = get_authenticated_member(request)
    if not member:
        return jsonify({'error': 'Authentication required'}), 401
    
    class_obj = Class.query.get(class_id)
    if not class_obj:
        return jsonify({'error': 'Class not found'}), 404
    
    # Check if member is the instructor or admin
    if class_obj.instructor_id != member.id and not member.is_admin():
        return jsonify({'error': 'Permission denied'}), 403
    
    enrollments = Enrollment.query.filter_by(class_id=class_id).all()
    
    enrollment_data = []
    for enrollment in enrollments:
        data = enrollment.to_dict()
        data['member'] = enrollment.member.to_dict()
        enrollment_data.append(data)
    
    return jsonify({
        'enrollments': enrollment_data,
        'total_enrolled': len([e for e in enrollments if e.status == 'enrolled']),
        'total_waitlisted': len([e for e in enrollments if e.status == 'waitlisted'])
    })

@classes_bp.route('/my-classes', methods=['GET'])
@cross_origin()
def get_my_classes():
    """Get classes for authenticated member (enrolled and hosted)"""
    member = get_authenticated_member(request)
    if not member:
        return jsonify({'error': 'Authentication required'}), 401
    
    # Get enrolled classes
    enrolled_classes = db.session.query(Class).join(Enrollment).filter(
        Enrollment.member_id == member.id,
        Enrollment.status.in_(['enrolled', 'waitlisted'])
    ).all()
    
    # Get hosted classes (if instructor)
    hosted_classes = []
    if member.is_instructor():
        hosted_classes = Class.query.filter_by(instructor_id=member.id).all()
    
    return jsonify({
        'enrolled_classes': [class_obj.to_dict() for class_obj in enrolled_classes],
        'hosted_classes': [class_obj.to_dict() for class_obj in hosted_classes]
    })

@classes_bp.route('/classes/<class_id>/resources', methods=['POST'])
@cross_origin()
def add_class_resource(class_id):
    """Add resource to a class (instructor only)"""
    member = get_authenticated_member(request)
    if not member:
        return jsonify({'error': 'Authentication required'}), 401
    
    class_obj = Class.query.get(class_id)
    if not class_obj:
        return jsonify({'error': 'Class not found'}), 404
    
    # Check if member is the instructor or admin
    if class_obj.instructor_id != member.id and not member.is_admin():
        return jsonify({'error': 'Permission denied'}), 403
    
    data = request.get_json()
    if not data or not all(k in data for k in ['title', 'resource_type']):
        return jsonify({'error': 'Title and resource type required'}), 400
    
    try:
        resource = ClassResource(
            class_id=class_id,
            title=data['title'].strip(),
            description=data.get('description', ''),
            resource_type=data['resource_type'],
            resource_url=data.get('resource_url', ''),
            is_public=data.get('is_public', False)
        )
        
        db.session.add(resource)
        db.session.commit()
        
        return jsonify({
            'message': 'Resource added successfully',
            'resource': resource.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Resource creation failed'}), 500

@classes_bp.route('/program-categories', methods=['GET'])
@cross_origin()
def get_program_categories():
    """Get available program categories"""
    categories = [
        {
            'id': 'technology',
            'name': 'Technology',
            'description': 'Programming, cybersecurity, data science, and emerging technologies',
            'subcategories': [
                '3D Design & Fabrication',
                'Programming & Software Development',
                'Cybersecurity & Network Administration',
                'Data Science & Analytics',
                'Robotics & Automation'
            ]
        },
        {
            'id': 'media',
            'name': 'Media & Creative',
            'description': 'Audio, video, design, and creative content production',
            'subcategories': [
                'Audio Production',
                'Film & Television Production',
                'Graphic Design & Digital Art',
                'Photography & Visual Media',
                'Game Design & Development'
            ]
        },
        {
            'id': 'engineering',
            'name': 'Engineering & Manufacturing',
            'description': 'Mechanical, electrical, civil, and environmental engineering',
            'subcategories': [
                'Mechanical Engineering Fundamentals',
                'Electrical Engineering Basics',
                'Civil Engineering & Construction',
                'Environmental Engineering'
            ]
        },
        {
            'id': 'business',
            'name': 'Business & Entrepreneurship',
            'description': 'Marketing, management, finance, and business development',
            'subcategories': [
                'Digital Marketing & Brand Strategy',
                'Business Development & Management',
                'Financial Literacy & Investment',
                'Project Management & Leadership'
            ]
        }
    ]
    
    return jsonify({
        'categories': categories
    })

@classes_bp.route('/dashboard-stats', methods=['GET'])
@cross_origin()
def get_dashboard_stats():
    """Get dashboard statistics for authenticated member"""
    member = get_authenticated_member(request)
    if not member:
        return jsonify({'error': 'Authentication required'}), 401
    
    # Get member's enrollment stats
    total_enrolled = Enrollment.query.filter_by(
        member_id=member.id,
        status='enrolled'
    ).count()
    
    completed_classes = Enrollment.query.filter_by(
        member_id=member.id,
        status='completed'
    ).count()
    
    certificates_earned = Enrollment.query.filter_by(
        member_id=member.id,
        certificate_issued=True
    ).count()
    
    # Get instructor stats if applicable
    hosted_classes = 0
    total_students_taught = 0
    if member.is_instructor():
        hosted_classes = Class.query.filter_by(instructor_id=member.id).count()
        total_students_taught = db.session.query(Enrollment).join(Class).filter(
            Class.instructor_id == member.id,
            Enrollment.status.in_(['enrolled', 'completed'])
        ).count()
    
    # Get upcoming classes
    upcoming_classes = db.session.query(Class).join(Enrollment).filter(
        Enrollment.member_id == member.id,
        Enrollment.status == 'enrolled',
        Class.scheduled_date >= datetime.utcnow()
    ).order_by(Class.scheduled_date.asc()).limit(5).all()
    
    return jsonify({
        'stats': {
            'total_enrolled': total_enrolled,
            'completed_classes': completed_classes,
            'certificates_earned': certificates_earned,
            'hosted_classes': hosted_classes,
            'total_students_taught': total_students_taught
        },
        'upcoming_classes': [class_obj.to_dict() for class_obj in upcoming_classes]
    })

