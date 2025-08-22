from flask import Blueprint, request, jsonify, session
from flask_cors import cross_origin
import uuid
import time
from datetime import datetime

streaming_bp = Blueprint('streaming', __name__)

# In-memory storage for demo purposes (use database in production)
active_streams = {}
stream_viewers = {}

@streaming_bp.route('/streams', methods=['GET'])
@cross_origin()
def get_active_streams():
    """Get list of active streams"""
    streams_list = []
    for stream_id, stream_data in active_streams.items():
        streams_list.append({
            'id': stream_id,
            'title': stream_data['title'],
            'broadcaster': stream_data['broadcaster'],
            'category': stream_data['category'],
            'viewers': len(stream_viewers.get(stream_id, [])),
            'started_at': stream_data['started_at'],
            'thumbnail': stream_data.get('thumbnail', '')
        })
    return jsonify(streams_list)

@streaming_bp.route('/streams/start', methods=['POST'])
@cross_origin()
def start_stream():
    """Start a new stream"""
    data = request.get_json()
    
    if not data or not all(k in data for k in ['title', 'broadcaster', 'category']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    stream_id = str(uuid.uuid4())
    
    stream_data = {
        'id': stream_id,
        'title': data['title'],
        'broadcaster': data['broadcaster'],
        'category': data['category'],
        'description': data.get('description', ''),
        'started_at': datetime.now().isoformat(),
        'thumbnail': data.get('thumbnail', ''),
        'status': 'live'
    }
    
    active_streams[stream_id] = stream_data
    stream_viewers[stream_id] = []
    
    return jsonify({
        'stream_id': stream_id,
        'message': 'Stream started successfully',
        'stream_data': stream_data
    })

@streaming_bp.route('/streams/<stream_id>/stop', methods=['POST'])
@cross_origin()
def stop_stream(stream_id):
    """Stop a stream"""
    if stream_id not in active_streams:
        return jsonify({'error': 'Stream not found'}), 404
    
    # Remove stream and viewers
    del active_streams[stream_id]
    if stream_id in stream_viewers:
        del stream_viewers[stream_id]
    
    return jsonify({'message': 'Stream stopped successfully'})

@streaming_bp.route('/streams/<stream_id>/join', methods=['POST'])
@cross_origin()
def join_stream(stream_id):
    """Join a stream as viewer"""
    if stream_id not in active_streams:
        return jsonify({'error': 'Stream not found'}), 404
    
    data = request.get_json()
    viewer_id = data.get('viewer_id', str(uuid.uuid4()))
    
    if stream_id not in stream_viewers:
        stream_viewers[stream_id] = []
    
    if viewer_id not in stream_viewers[stream_id]:
        stream_viewers[stream_id].append(viewer_id)
    
    return jsonify({
        'message': 'Joined stream successfully',
        'viewer_id': viewer_id,
        'stream_data': active_streams[stream_id],
        'viewer_count': len(stream_viewers[stream_id])
    })

@streaming_bp.route('/streams/<stream_id>/leave', methods=['POST'])
@cross_origin()
def leave_stream(stream_id):
    """Leave a stream"""
    data = request.get_json()
    viewer_id = data.get('viewer_id')
    
    if stream_id in stream_viewers and viewer_id in stream_viewers[stream_id]:
        stream_viewers[stream_id].remove(viewer_id)
    
    return jsonify({'message': 'Left stream successfully'})

@streaming_bp.route('/streams/<stream_id>', methods=['GET'])
@cross_origin()
def get_stream_details(stream_id):
    """Get details of a specific stream"""
    if stream_id not in active_streams:
        return jsonify({'error': 'Stream not found'}), 404
    
    stream_data = active_streams[stream_id].copy()
    stream_data['viewer_count'] = len(stream_viewers.get(stream_id, []))
    
    return jsonify(stream_data)

@streaming_bp.route('/streams/<stream_id>/chat', methods=['POST'])
@cross_origin()
def send_chat_message(stream_id):
    """Send a chat message to a stream"""
    if stream_id not in active_streams:
        return jsonify({'error': 'Stream not found'}), 404
    
    data = request.get_json()
    
    if not data or not all(k in data for k in ['message', 'username']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    # In a real implementation, you would store and broadcast this message
    # For now, we'll just return success
    chat_message = {
        'id': str(uuid.uuid4()),
        'username': data['username'],
        'message': data['message'],
        'timestamp': datetime.now().isoformat()
    }
    
    return jsonify({
        'message': 'Chat message sent',
        'chat_message': chat_message
    })

@streaming_bp.route('/streams/categories', methods=['GET'])
@cross_origin()
def get_stream_categories():
    """Get available stream categories"""
    categories = [
        'Technology',
        'Education',
        'STEAM',
        '3D Design',
        'Audio Production',
        'Art & Design',
        'Film & TV',
        'Programming',
        'Maker Space',
        'Certification',
        'Workshop',
        'Tutorial'
    ]
    return jsonify(categories)

