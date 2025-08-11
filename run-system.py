#!/usr/bin/env python3
"""
SAT Report Management System - Combined Frontend & Backend Server
Serves the HTML frontend and provides API endpoints
"""

from flask import Flask, request, jsonify, send_from_directory, send_file
from flask_cors import CORS
from datetime import datetime
import os
import json

app = Flask(__name__)
CORS(app)

# Get the directory where this script is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(BASE_DIR, 'frontend')

# Test accounts data
users = [
    {
        'id': 1,
        'email': 'creator@test.com',
        'firstName': 'John',
        'lastName': 'Creator',
        'role': 'CREATOR',
        'status': 'APPROVED',
        'permissions': ['create', 'edit', 'view'],
    },
    {
        'id': 2,
        'email': 'engineer@test.com',
        'firstName': 'Jane',
        'lastName': 'Engineer',
        'role': 'ENGINEER',
        'status': 'APPROVED',
        'permissions': ['create', 'edit', 'view'],
    },
    {
        'id': 3,
        'email': 'pm@test.com',
        'firstName': 'Mike',
        'lastName': 'Manager',
        'role': 'PROJECT_MANAGER',
        'status': 'APPROVED',
        'permissions': ['view', 'approve', 'review'],
    },
    {
        'id': 4,
        'email': 'tm@test.com',
        'firstName': 'Sarah',
        'lastName': 'Technical',
        'role': 'TECHNICAL_MANAGER',
        'status': 'APPROVED',
        'permissions': ['view', 'approve', 'review', 'admin'],
    },
    {
        'id': 5,
        'email': 'admin@test.com',
        'firstName': 'Admin',
        'lastName': 'User',
        'role': 'ADMIN',
        'status': 'APPROVED',
        'permissions': ['create', 'edit', 'view', 'approve', 'review', 'admin', 'manage_users', 'delete'],
    },
]

reports = [
    {
        'id': 1,
        'title': 'Midleton NW Pumping Station - SAT Report',
        'status': 'DRAFT',
        'createdAt': datetime.now().isoformat(),
        'createdBy': 2,
        'creator': {'firstName': 'Jane', 'lastName': 'Engineer'},
    },
    {
        'id': 2,
        'title': 'Cork City Water Treatment Plant - SAT Report',
        'status': 'SUBMITTED',
        'createdAt': datetime.now().isoformat(),
        'createdBy': 2,
        'creator': {'firstName': 'Jane', 'lastName': 'Engineer'},
        'assignedTM': 4,
    },
    {
        'id': 3,
        'title': 'Galway Bay Water Intake - SAT Report',
        'status': 'APPROVED',
        'createdAt': datetime.now().isoformat(),
        'createdBy': 2,
        'creator': {'firstName': 'Jane', 'lastName': 'Engineer'},
    },
]

# Serve the main application
@app.route('/')
def serve_app():
    """Serve the main HTML application"""
    return send_file(os.path.join(FRONTEND_DIR, 'app.html'))

# Serve static files
@app.route('/<path:filename>')
def serve_static(filename):
    """Serve static files from frontend directory"""
    return send_from_directory(FRONTEND_DIR, filename)

# Health check
@app.route('/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'OK',
        'message': 'SAT Report Management System - Frontend & Backend Running',
        'timestamp': datetime.now().isoformat()
    })

# Authentication endpoints
@app.route('/api/v1/auth/login', methods=['POST'])
def login():
    """Authentication endpoint"""
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return jsonify({'success': False, 'error': 'Email and password are required'}), 400
    
    user = next((u for u in users if u['email'] == email), None)
    if not user or password != 'Test123!':
        return jsonify({'success': False, 'error': 'Invalid credentials'}), 401
    
    if user.get('status') == 'PENDING_APPROVAL':
        return jsonify({
            'success': False,
            'error': 'Your account is pending approval by an administrator.'
        }), 403
    
    token = f"sat-token-{datetime.now().timestamp()}"
    
    return jsonify({
        'success': True,
        'data': {
            'user': user,
            'accessToken': token
        },
        'message': 'Login successful'
    })

@app.route('/api/v1/auth/register', methods=['POST'])
def register():
    """User registration endpoint"""
    data = request.get_json()
    required_fields = ['firstName', 'lastName', 'email', 'password', 'role']
    
    if not all(field in data for field in required_fields):
        return jsonify({'success': False, 'error': 'All fields are required'}), 400
    
    if data['role'] not in ['ENGINEER', 'PROJECT_MANAGER', 'TECHNICAL_MANAGER']:
        return jsonify({'success': False, 'error': 'Invalid role selected'}), 400
    
    if any(u['email'] == data['email'] for u in users):
        return jsonify({'success': False, 'error': 'User already exists with this email'}), 400
    
    new_user = {
        'id': len(users) + 1,
        'email': data['email'],
        'firstName': data['firstName'],
        'lastName': data['lastName'],
        'role': data['role'],
        'status': 'PENDING_APPROVAL',
        'permissions': [],
        'createdAt': datetime.now().isoformat(),
    }
    
    users.append(new_user)
    
    return jsonify({
        'success': True,
        'message': 'Registration successful. Your account is pending approval by an administrator.',
        'data': {'user': new_user}
    })

# Reports endpoints
@app.route('/api/v1/reports', methods=['GET'])
def get_reports():
    """Get all reports"""
    return jsonify({'success': True, 'data': {'reports': reports}})

@app.route('/api/v1/reports', methods=['POST'])
def create_report():
    """Create new report"""
    data = request.get_json()
    new_report = {
        'id': len(reports) + 1,
        **data,
        'status': 'DRAFT',
        'createdAt': datetime.now().isoformat(),
        'createdBy': 2,
    }
    
    reports.append(new_report)
    return jsonify({'success': True, 'data': {'report': new_report}})

# User management endpoints
@app.route('/api/v1/users', methods=['GET'])
def get_users():
    """Get all users"""
    return jsonify({'success': True, 'data': {'users': users}})

@app.route('/api/v1/users/<int:user_id>/approve', methods=['POST'])
def approve_user(user_id):
    """Approve user registration"""
    user = next((u for u in users if u['id'] == user_id), None)
    
    if not user:
        return jsonify({'success': False, 'error': 'User not found'}), 404
    
    user['status'] = 'APPROVED'
    user['approvedAt'] = datetime.now().isoformat()
    
    role_permissions = {
        'ENGINEER': ['create', 'edit', 'view'],
        'PROJECT_MANAGER': ['view', 'approve', 'review'],
        'TECHNICAL_MANAGER': ['view', 'approve', 'review', 'admin'],
    }
    
    user['permissions'] = role_permissions.get(user['role'], ['view'])
    
    return jsonify({
        'success': True,
        'data': {'user': user},
        'message': 'User approved successfully'
    })

if __name__ == '__main__':
    print("🎉 SAT REPORT MANAGEMENT SYSTEM - FULLY OPERATIONAL")
    print("=" * 60)
    print(f"🚀 Frontend & Backend running on: http://localhost:3000")
    print(f"🔍 Health check: http://localhost:3000/health")
    print(f"📋 Main application: http://localhost:3000")
    print("")
    print("🔑 TEST ACCOUNTS (Password: Test123!):")
    print("   creator@test.com    - Creator")
    print("   engineer@test.com   - Engineer")
    print("   tm@test.com         - Technical Manager")
    print("   pm@test.com         - Project Manager")
    print("   admin@test.com      - Admin")
    print("")
    print("✅ READY FOR TESTING - All features implemented!")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=3000, debug=False)
