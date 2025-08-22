from flask import Blueprint, request, jsonify
from flask_cors import cross_origin
import uuid
from datetime import datetime

donations_bp = Blueprint('donations', __name__)

# In-memory storage for demo purposes (use database in production)
donations = []
donors = {}

@donations_bp.route('/donations', methods=['POST'])
@cross_origin()
def create_donation():
    """Process a new donation"""
    data = request.get_json()
    
    required_fields = ['amount', 'donor_name', 'donor_email', 'donation_type']
    if not data or not all(k in data for k in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    # Validate amount
    try:
        amount = float(data['amount'])
        if amount <= 0:
            return jsonify({'error': 'Amount must be greater than 0'}), 400
    except ValueError:
        return jsonify({'error': 'Invalid amount format'}), 400
    
    donation_id = str(uuid.uuid4())
    
    donation = {
        'id': donation_id,
        'amount': amount,
        'donor_name': data['donor_name'],
        'donor_email': data['donor_email'],
        'donation_type': data['donation_type'],  # 'one-time' or 'recurring'
        'frequency': data.get('frequency', 'monthly'),  # for recurring donations
        'program': data.get('program', 'general'),
        'message': data.get('message', ''),
        'anonymous': data.get('anonymous', False),
        'created_at': datetime.now().isoformat(),
        'status': 'completed',  # In real app: 'pending', 'completed', 'failed'
        'payment_method': data.get('payment_method', 'credit_card')
    }
    
    donations.append(donation)
    
    # Update donor information
    donor_key = data['donor_email']
    if donor_key not in donors:
        donors[donor_key] = {
            'name': data['donor_name'],
            'email': data['donor_email'],
            'total_donated': 0,
            'donation_count': 0,
            'first_donation': donation['created_at'],
            'last_donation': donation['created_at']
        }
    
    donors[donor_key]['total_donated'] += amount
    donors[donor_key]['donation_count'] += 1
    donors[donor_key]['last_donation'] = donation['created_at']
    
    return jsonify({
        'message': 'Donation processed successfully',
        'donation_id': donation_id,
        'donation': donation
    })

@donations_bp.route('/donations', methods=['GET'])
@cross_origin()
def get_donations():
    """Get list of donations (for admin purposes)"""
    # Filter out sensitive information for public view
    public_donations = []
    for donation in donations:
        if not donation['anonymous']:
            public_donations.append({
                'id': donation['id'],
                'amount': donation['amount'],
                'donor_name': donation['donor_name'],
                'program': donation['program'],
                'message': donation['message'],
                'created_at': donation['created_at']
            })
    
    return jsonify(public_donations)

@donations_bp.route('/donations/stats', methods=['GET'])
@cross_origin()
def get_donation_stats():
    """Get donation statistics"""
    total_raised = sum(d['amount'] for d in donations)
    total_donors = len(donors)
    total_donations = len(donations)
    
    # Calculate average donation
    avg_donation = total_raised / total_donations if total_donations > 0 else 0
    
    # Get recent donations (last 10)
    recent_donations = sorted(donations, key=lambda x: x['created_at'], reverse=True)[:10]
    recent_public = []
    for donation in recent_donations:
        if not donation['anonymous']:
            recent_public.append({
                'donor_name': donation['donor_name'],
                'amount': donation['amount'],
                'program': donation['program'],
                'created_at': donation['created_at']
            })
    
    return jsonify({
        'total_raised': total_raised,
        'total_donors': total_donors,
        'total_donations': total_donations,
        'average_donation': round(avg_donation, 2),
        'recent_donations': recent_public
    })

@donations_bp.route('/donations/programs', methods=['GET'])
@cross_origin()
def get_donation_programs():
    """Get available programs for targeted donations"""
    programs = [
        {
            'id': 'general',
            'name': 'General Fund',
            'description': 'Support all Digi2U programs and operations'
        },
        {
            'id': '3d_design',
            'name': '3D Design & Fabrication',
            'description': 'Fund 3D printing equipment and materials'
        },
        {
            'id': 'audio_production',
            'name': 'Audio Production',
            'description': 'Support audio equipment and studio setup'
        },
        {
            'id': 'streaming',
            'name': 'Streaming & Broadcasting',
            'description': 'Fund streaming equipment and platform development'
        },
        {
            'id': 'scholarships',
            'name': 'Student Scholarships',
            'description': 'Provide scholarships for underserved students'
        },
        {
            'id': 'equipment',
            'name': 'Equipment & Technology',
            'description': 'Purchase new technology and equipment'
        },
        {
            'id': 'makerspace',
            'name': 'Community Maker-spaces',
            'description': 'Establish maker-spaces in local communities'
        }
    ]
    return jsonify(programs)

@donations_bp.route('/donations/<donation_id>', methods=['GET'])
@cross_origin()
def get_donation_details(donation_id):
    """Get details of a specific donation"""
    donation = next((d for d in donations if d['id'] == donation_id), None)
    
    if not donation:
        return jsonify({'error': 'Donation not found'}), 404
    
    return jsonify(donation)

@donations_bp.route('/donations/recurring/<donor_email>', methods=['GET'])
@cross_origin()
def get_recurring_donations(donor_email):
    """Get recurring donations for a donor"""
    recurring = [d for d in donations if d['donor_email'] == donor_email and d['donation_type'] == 'recurring']
    return jsonify(recurring)

@donations_bp.route('/donations/recurring/<donation_id>/cancel', methods=['POST'])
@cross_origin()
def cancel_recurring_donation(donation_id):
    """Cancel a recurring donation"""
    donation = next((d for d in donations if d['id'] == donation_id), None)
    
    if not donation:
        return jsonify({'error': 'Donation not found'}), 404
    
    if donation['donation_type'] != 'recurring':
        return jsonify({'error': 'Not a recurring donation'}), 400
    
    # In a real implementation, you would update the status
    donation['status'] = 'cancelled'
    donation['cancelled_at'] = datetime.now().isoformat()
    
    return jsonify({'message': 'Recurring donation cancelled successfully'})

@donations_bp.route('/donations/impact', methods=['GET'])
@cross_origin()
def get_donation_impact():
    """Get impact metrics for donations"""
    total_raised = sum(d['amount'] for d in donations)
    
    # Calculate impact metrics (example calculations)
    students_helped = int(total_raised / 100)  # $100 per student
    equipment_purchased = int(total_raised / 500)  # $500 per equipment
    programs_funded = int(total_raised / 1000)  # $1000 per program
    
    impact = {
        'total_raised': total_raised,
        'students_helped': students_helped,
        'equipment_purchased': equipment_purchased,
        'programs_funded': programs_funded,
        'community_impact': {
            'maker_spaces_created': max(1, int(total_raised / 5000)),
            'workshops_conducted': max(5, int(total_raised / 200)),
            'certifications_awarded': max(10, int(total_raised / 150))
        }
    }
    
    return jsonify(impact)

