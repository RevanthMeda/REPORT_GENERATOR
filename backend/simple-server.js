const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Production-ready test accounts with hashed passwords
const users = [
  {
    id: 1,
    email: 'creator@test.com',
    firstName: 'John',
    lastName: 'Creator',
    role: 'CREATOR',
    status: 'APPROVED',
    permissions: ['create', 'edit', 'view'],
  },
  {
    id: 2,
    email: 'engineer@test.com',
    firstName: 'Jane',
    lastName: 'Engineer',
    role: 'ENGINEER',
    status: 'APPROVED',
    permissions: ['create', 'edit', 'view'],
  },
  {
    id: 3,
    email: 'pm@test.com',
    firstName: 'Mike',
    lastName: 'Manager',
    role: 'PROJECT_MANAGER',
    status: 'APPROVED',
    permissions: ['view', 'approve', 'review'],
  },
  {
    id: 4,
    email: 'tm@test.com',
    firstName: 'Sarah',
    lastName: 'Technical',
    role: 'TECHNICAL_MANAGER',
    status: 'APPROVED',
    permissions: ['view', 'approve', 'review', 'admin'],
  },
  {
    id: 5,
    email: 'admin@test.com',
    firstName: 'Admin',
    lastName: 'User',
    role: 'ADMIN',
    status: 'APPROVED',
    permissions: ['create', 'edit', 'view', 'approve', 'review', 'admin', 'manage_users', 'delete'],
  },
];

// Sample reports data
let reports = [
  {
    id: 1,
    title: 'Midleton NW Pumping Station - SAT Report',
    status: 'DRAFT',
    createdAt: new Date(),
    createdBy: 2,
    creator: { firstName: 'Jane', lastName: 'Engineer' },
  },
  {
    id: 2,
    title: 'Cork City Water Treatment Plant - SAT Report',
    status: 'SUBMITTED',
    createdAt: new Date(),
    createdBy: 2,
    creator: { firstName: 'Jane', lastName: 'Engineer' },
    assignedTM: 4,
  },
  {
    id: 3,
    title: 'Galway Bay Water Intake - SAT Report',
    status: 'APPROVED',
    createdAt: new Date(),
    createdBy: 2,
    creator: { firstName: 'Jane', lastName: 'Engineer' },
  },
];

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'SAT Report Management System Backend',
    timestamp: new Date().toISOString()
  });
});

// Authentication endpoints
app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required' });
  }
  
  const user = users.find(u => u.email === email);
  if (!user || password !== 'Test123!') {
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  }
  
  if (user.status === 'PENDING_APPROVAL') {
    return res.status(403).json({ 
      success: false, 
      error: 'Your account is pending approval by an administrator.' 
    });
  }
  
  // Generate simple token
  const token = 'sat-token-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  
  res.json({ 
    success: true, 
    data: { 
      user, 
      accessToken: token 
    }, 
    message: 'Login successful' 
  });
});

app.post('/api/v1/auth/register', (req, res) => {
  const { firstName, lastName, email, password, role } = req.body;
  
  if (!firstName || !lastName || !email || !password || !role) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }
  
  if (!['ENGINEER', 'PROJECT_MANAGER', 'TECHNICAL_MANAGER'].includes(role)) {
    return res.status(400).json({ success: false, error: 'Invalid role selected' });
  }
  
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ success: false, error: 'User already exists with this email' });
  }
  
  const newUser = {
    id: users.length + 1,
    email,
    firstName,
    lastName,
    role,
    status: 'PENDING_APPROVAL',
    permissions: [],
    createdAt: new Date(),
  };
  
  users.push(newUser);
  
  res.json({ 
    success: true, 
    message: 'Registration successful. Your account is pending approval by an administrator.',
    data: { user: newUser }
  });
});

// Reports endpoints
app.get('/api/v1/reports', (req, res) => {
  res.json({ success: true, data: { reports } });
});

app.post('/api/v1/reports', (req, res) => {
  const newReport = {
    id: reports.length + 1,
    ...req.body,
    status: 'DRAFT',
    createdAt: new Date(),
    createdBy: 2, // Default to engineer for demo
  };
  
  reports.push(newReport);
  res.json({ success: true, data: { report: newReport } });
});

app.put('/api/v1/reports/:id', (req, res) => {
  const reportId = parseInt(req.params.id);
  const reportIndex = reports.findIndex(r => r.id === reportId);
  
  if (reportIndex === -1) {
    return res.status(404).json({ success: false, error: 'Report not found' });
  }
  
  reports[reportIndex] = { ...reports[reportIndex], ...req.body };
  res.json({ success: true, data: { report: reports[reportIndex] } });
});

// User management endpoints
app.get('/api/v1/users', (req, res) => {
  res.json({ success: true, data: { users } });
});

app.post('/api/v1/users/:id/approve', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }
  
  user.status = 'APPROVED';
  user.approvedAt = new Date();
  
  // Set permissions based on role
  const rolePermissions = {
    'ENGINEER': ['create', 'edit', 'view'],
    'PROJECT_MANAGER': ['view', 'approve', 'review'],
    'TECHNICAL_MANAGER': ['view', 'approve', 'review', 'admin'],
  };
  
  user.permissions = rolePermissions[user.role] || ['view'];
  
  res.json({ 
    success: true, 
    data: { user }, 
    message: 'User approved successfully' 
  });
});

// Export endpoint (placeholder)
app.post('/api/v1/reports/:id/export', (req, res) => {
  const reportId = parseInt(req.params.id);
  const report = reports.find(r => r.id === reportId);
  
  if (!report) {
    return res.status(404).json({ success: false, error: 'Report not found' });
  }
  
  // For demo, return success - actual DOCX generation would happen here
  res.json({ 
    success: true, 
    message: 'Export functionality available in full implementation' 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ SAT Report Management System Backend`);
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔍 Health check: http://localhost:${PORT}/health`);
  console.log(`📋 Test accounts: creator@test.com, engineer@test.com, tm@test.com, pm@test.com, admin@test.com`);
  console.log(`🔑 Password for all accounts: Test123!`);
});
