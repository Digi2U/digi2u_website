from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import uuid

db = SQLAlchemy()

class Member(db.Model):
    __tablename__ = 'members'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    bio = db.Column(db.Text)
    profile_picture = db.Column(db.String(255))
    location = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    
    # Role and status
    role = db.Column(db.String(20), default='member')  # member, instructor, admin
    status = db.Column(db.String(20), default='active')  # active, inactive, suspended
    email_verified = db.Column(db.Boolean, default=False)
    
    # Professional information
    expertise_areas = db.Column(db.Text)  # JSON string of expertise areas
    teaching_experience = db.Column(db.Text)
    qualifications = db.Column(db.Text)
    social_links = db.Column(db.Text)  # JSON string of social media links
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_login = db.Column(db.DateTime)
    
    # Relationships
    hosted_classes = db.relationship('Class', backref='instructor', lazy=True, foreign_keys='Class.instructor_id')
    enrollments = db.relationship('Enrollment', backref='member', lazy=True)
    
    def __init__(self, email, password, first_name, last_name, **kwargs):
        self.email = email
        self.set_password(password)
        self.first_name = first_name
        self.last_name = last_name
        for key, value in kwargs.items():
            if hasattr(self, key):
                setattr(self, key, value)
    
    def set_password(self, password):
        """Hash and set the password"""
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """Check if provided password matches the hash"""
        return check_password_hash(self.password_hash, password)
    
    def get_full_name(self):
        """Get the member's full name"""
        return f"{self.first_name} {self.last_name}"
    
    def is_instructor(self):
        """Check if member has instructor privileges"""
        return self.role in ['instructor', 'admin']
    
    def is_admin(self):
        """Check if member has admin privileges"""
        return self.role == 'admin'
    
    def update_last_login(self):
        """Update the last login timestamp"""
        self.last_login = datetime.utcnow()
        db.session.commit()
    
    def to_dict(self, include_sensitive=False):
        """Convert member to dictionary"""
        data = {
            'id': self.id,
            'email': self.email,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'full_name': self.get_full_name(),
            'bio': self.bio,
            'profile_picture': self.profile_picture,
            'location': self.location,
            'role': self.role,
            'status': self.status,
            'email_verified': self.email_verified,
            'expertise_areas': self.expertise_areas,
            'teaching_experience': self.teaching_experience,
            'qualifications': self.qualifications,
            'social_links': self.social_links,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None
        }
        
        if include_sensitive:
            data['phone'] = self.phone
            data['updated_at'] = self.updated_at.isoformat() if self.updated_at else None
        
        return data

class Class(db.Model):
    __tablename__ = 'classes'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    program_category = db.Column(db.String(50), nullable=False)
    instructor_id = db.Column(db.String(36), db.ForeignKey('members.id'), nullable=False)
    
    # Scheduling
    scheduled_date = db.Column(db.DateTime, nullable=False)
    duration_minutes = db.Column(db.Integer, default=60)
    timezone = db.Column(db.String(50), default='UTC')
    
    # Class details
    max_attendees = db.Column(db.Integer, default=50)
    prerequisites = db.Column(db.Text)
    learning_objectives = db.Column(db.Text)
    materials_needed = db.Column(db.Text)
    
    # Format and delivery
    format_type = db.Column(db.String(20), default='live')  # live, recorded, hybrid
    meeting_link = db.Column(db.String(255))
    recording_url = db.Column(db.String(255))
    
    # Pricing and access
    is_free = db.Column(db.Boolean, default=True)
    price = db.Column(db.Float, default=0.0)
    requires_approval = db.Column(db.Boolean, default=False)
    
    # Status and metadata
    status = db.Column(db.String(20), default='scheduled')  # scheduled, live, completed, cancelled
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    enrollments = db.relationship('Enrollment', backref='class_session', lazy=True)
    resources = db.relationship('ClassResource', backref='class_session', lazy=True)
    
    def get_enrolled_count(self):
        """Get the number of enrolled students"""
        return len([e for e in self.enrollments if e.status == 'enrolled'])
    
    def has_space_available(self):
        """Check if class has space for more students"""
        return self.get_enrolled_count() < self.max_attendees
    
    def to_dict(self):
        """Convert class to dictionary"""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'program_category': self.program_category,
            'instructor': self.instructor.to_dict() if self.instructor else None,
            'scheduled_date': self.scheduled_date.isoformat() if self.scheduled_date else None,
            'duration_minutes': self.duration_minutes,
            'timezone': self.timezone,
            'max_attendees': self.max_attendees,
            'enrolled_count': self.get_enrolled_count(),
            'has_space': self.has_space_available(),
            'prerequisites': self.prerequisites,
            'learning_objectives': self.learning_objectives,
            'materials_needed': self.materials_needed,
            'format_type': self.format_type,
            'is_free': self.is_free,
            'price': self.price,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Enrollment(db.Model):
    __tablename__ = 'enrollments'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    member_id = db.Column(db.String(36), db.ForeignKey('members.id'), nullable=False)
    class_id = db.Column(db.String(36), db.ForeignKey('classes.id'), nullable=False)
    
    status = db.Column(db.String(20), default='enrolled')  # enrolled, waitlisted, completed, cancelled
    enrolled_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    
    # Progress tracking
    attendance_status = db.Column(db.String(20))  # attended, absent, partial
    completion_percentage = db.Column(db.Float, default=0.0)
    certificate_issued = db.Column(db.Boolean, default=False)
    
    def to_dict(self):
        """Convert enrollment to dictionary"""
        return {
            'id': self.id,
            'member_id': self.member_id,
            'class_id': self.class_id,
            'status': self.status,
            'enrolled_at': self.enrolled_at.isoformat() if self.enrolled_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'attendance_status': self.attendance_status,
            'completion_percentage': self.completion_percentage,
            'certificate_issued': self.certificate_issued
        }

class ClassResource(db.Model):
    __tablename__ = 'class_resources'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    class_id = db.Column(db.String(36), db.ForeignKey('classes.id'), nullable=False)
    
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    resource_type = db.Column(db.String(50), nullable=False)  # document, video, link, file
    resource_url = db.Column(db.String(500))
    file_path = db.Column(db.String(500))
    
    is_public = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert resource to dictionary"""
        return {
            'id': self.id,
            'class_id': self.class_id,
            'title': self.title,
            'description': self.description,
            'resource_type': self.resource_type,
            'resource_url': self.resource_url,
            'is_public': self.is_public,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

