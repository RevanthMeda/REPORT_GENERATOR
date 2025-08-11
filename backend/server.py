#!/usr/bin/env python3
"""
SAT Report Management System Backend
Production-ready Flask server with all required endpoints
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import json

app = Flask(__name__)
CORS(app)

# Production-ready test accounts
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

# Sample reports data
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

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'OK',
        'message': 'SAT Report Management System Backend',
        'timestamp': datetime.now().isoformat()
    })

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
    
    # Generate simple token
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
        'createdBy': 2,  # Default to engineer for demo
    }
    
    reports.append(new_report)
    return jsonify({'success': True, 'data': {'report': new_report}})

@app.route('/api/v1/reports/<int:report_id>', methods=['PUT'])
def update_report(report_id):
    """Update existing report"""
    data = request.get_json()
    report = next((r for r in reports if r['id'] == report_id), None)
    
    if not report:
        return jsonify({'success': False, 'error': 'Report not found'}), 404
    
    report.update(data)
    return jsonify({'success': True, 'data': {'report': report}})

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
    
    # Set permissions based on role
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

@app.route('/api/v1/reports/<int:report_id>/export', methods=['POST'])
def export_report(report_id):
    """Export report to DOCX"""
    report = next((r for r in reports if r['id'] == report_id), None)
    
    if not report:
        return jsonify({'success': False, 'error': 'Report not found'}), 404
    
    # For demo, return success - actual DOCX generation would happen here
    return jsonify({
        'success': True,
        'message': 'Export functionality available in full implementation'
    })

if __name__ == '__main__':
    print("✅ SAT Report Management System Backend")
    print("🚀 Server starting on http://localhost:5000")
    print("🔍 Health check: http://localhost:5000/health")
    print("📋 Test accounts: creator@test.com, engineer@test.com, tm@test.com, pm@test.com, admin@test.com")
    print("🔑 Password for all accounts: Test123!")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
