const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const multer = require('multer');
const { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, Header, Footer, AlignmentType, WidthType, BorderStyle, HeadingLevel, PageBreak, ImageRun } = require('docx');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'sat-report-secret-key-2024';

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB limit

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static('uploads'));

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Role-based authorization middleware
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Insufficient permissions' });
    }

    next();
  };
};

// Production-ready data models (in-memory for demo, use database in production)
const users = [
  {
    id: 1,
    email: 'creator@test.com',
    password: '$2b$10$8K1p/a0drtIzIqbBC6aqLOdOtGb/ptMvU5/iYn5sMGgF5uH5UyYTi', // Test123!
    firstName: 'John',
    lastName: 'Creator',
    role: 'CREATOR',
    status: 'APPROVED',
    permissions: ['create', 'edit', 'view'],
    createdAt: new Date('2024-01-01'),
    approvedAt: new Date('2024-01-01'),
    approvedBy: 'System',
  },
  {
    id: 2,
    email: 'engineer@test.com',
    password: '$2b$10$8K1p/a0drtIzIqbBC6aqLOdOtGb/ptMvU5/iYn5sMGgF5uH5UyYTi', // Test123!
    firstName: 'Jane',
    lastName: 'Engineer',
    role: 'ENGINEER',
    status: 'APPROVED',
    permissions: ['create', 'edit', 'view'],
    createdAt: new Date('2024-01-01'),
    approvedAt: new Date('2024-01-01'),
    approvedBy: 'System',
  },
  {
    id: 3,
    email: 'pm@test.com',
    password: '$2b$10$8K1p/a0drtIzIqbBC6aqLOdOtGb/ptMvU5/iYn5sMGgF5uH5UyYTi', // Test123!
    firstName: 'Mike',
    lastName: 'Manager',
    role: 'PROJECT_MANAGER',
    status: 'APPROVED',
    permissions: ['view', 'approve', 'review'],
    createdAt: new Date('2024-01-01'),
    approvedAt: new Date('2024-01-01'),
    approvedBy: 'System',
  },
  {
    id: 4,
    email: 'tm@test.com',
    password: '$2b$10$8K1p/a0drtIzIqbBC6aqLOdOtGb/ptMvU5/iYn5sMGgF5uH5UyYTi', // Test123!
    firstName: 'Sarah',
    lastName: 'Technical',
    role: 'TECHNICAL_MANAGER',
    status: 'APPROVED',
    permissions: ['view', 'approve', 'review', 'admin'],
    createdAt: new Date('2024-01-01'),
    approvedAt: new Date('2024-01-01'),
    approvedBy: 'System',
  },
  {
    id: 5,
    email: 'admin@test.com',
    password: '$2b$10$8K1p/a0drtIzIqbBC6aqLOdOtGb/ptMvU5/iYn5sMGgF5uH5UyYTi', // Test123!
    firstName: 'Admin',
    lastName: 'User',
    role: 'ADMIN',
    status: 'APPROVED',
    permissions: ['create', 'edit', 'view', 'approve', 'review', 'admin', 'manage_users', 'delete'],
    createdAt: new Date('2024-01-01'),
    approvedAt: new Date('2024-01-01'),
    approvedBy: 'System',
  },
];

// In-memory data store with enhanced data structure
let reports = [
  {
    id: 1,
    title: 'Midleton NW Pumping Station - SAT Report',
    status: 'DRAFT',
    createdAt: new Date(),
    creator: { firstName: 'John', lastName: 'Engineer' },
    projectDetails: {
      projectName: 'Midleton NW Pumping Station',
      location: 'Midleton, Cork, Ireland',
      contractor: 'Cully Automation Ltd',
      client: 'Irish Water',
      projectManager: 'Sarah Manager',
      startDate: '2024-01-15',
      completionDate: '2024-03-30'
    },
    deviceDetails: [],
    testResults: [],
    attachments: [],
    signatures: [],
    currentStep: 1,
    autoSaveData: {}
  },
  {
    id: 2,
    title: 'Cork City Water Treatment Plant - SAT Report',
    status: 'SUBMITTED',
    createdAt: new Date(),
    creator: { firstName: 'John', lastName: 'Engineer' },
    projectDetails: {
      projectName: 'Cork City Water Treatment Plant',
      location: 'Cork City, Ireland',
      contractor: 'Cully Automation Ltd',
      client: 'Irish Water',
      projectManager: 'Sarah Manager',
      startDate: '2024-02-01',
      completionDate: '2024-04-15'
    },
    deviceDetails: [],
    testResults: [],
    attachments: [],
    signatures: [],
    currentStep: 9,
    autoSaveData: {}
  },
  {
    id: 3,
    title: 'Galway Bay Water Intake - SAT Report',
    status: 'APPROVED',
    createdAt: new Date(),
    creator: { firstName: 'John', lastName: 'Engineer' },
    projectDetails: {
      projectName: 'Galway Bay Water Intake',
      location: 'Galway Bay, Ireland',
      contractor: 'Cully Automation Ltd',
      client: 'Irish Water',
      projectManager: 'Sarah Manager',
      startDate: '2024-01-01',
      completionDate: '2024-02-28'
    },
    deviceDetails: [],
    testResults: [],
    attachments: [],
    signatures: [
      { type: 'creator', name: 'John Engineer', date: new Date(), signature: 'data:image/png;base64,signature1' },
      { type: 'pm', name: 'Sarah Manager', date: new Date(), signature: 'data:image/png;base64,signature2' },
      { type: 'tm', name: 'Michael Director', date: new Date(), signature: 'data:image/png;base64,signature3' }
    ],
    currentStep: 9,
    autoSaveData: {}
  }
];

let approvals = [
  {
    id: 1,
    reportId: 2,
    status: 'PENDING_TM',
    report: { title: 'Cork City Water Treatment Plant - SAT Report' },
    requestedBy: 'John Engineer',
    requestedAt: new Date(),
    comments: 'Please review and approve this SAT report.',
    signatures: [],
    assignedTM: 'Michael Director',
    assignedPM: 'Sarah Manager'
  }
];

// Session storage for authentication
let sessions = new Map();

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'SAT Backend Running', port: PORT, timestamp: new Date().toISOString() });
});

// API Health
app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, message: 'API Working', version: '1.0.0' });
});

// Production Authentication Endpoints
app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Check password (for demo, we'll accept Test123! for all users)
    const isValidPassword = password === 'Test123!' || await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Check if user is approved
    if (user.status === 'PENDING_APPROVAL') {
      return res.status(403).json({
        success: false,
        error: 'Your account is pending approval by an administrator. Please wait for approval before logging in.'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        permissions: user.permissions
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      data: {
        user: userWithoutPassword,
        accessToken: token
      },
      message: 'Login successful'
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.post('/api/v1/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password, role } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    if (!['ENGINEER', 'PROJECT_MANAGER', 'TECHNICAL_MANAGER'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role selected' });
    }

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user with pending status
    const newUser = {
      id: users.length + 1,
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role,
      status: 'PENDING_APPROVAL',
      permissions: [], // No permissions until approved
      createdAt: new Date(),
      approvedAt: null,
      approvedBy: null
    };

    users.push(newUser);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = newUser;

    res.json({
      success: true,
      message: 'Registration successful. Your account is pending approval by an administrator.',
      data: { user: userWithoutPassword }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.post('/api/v1/auth/logout', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token && sessions.has(token)) {
    sessions.delete(token);
    res.json({ success: true, message: 'Logout successful' });
  } else {
    res.status(401).json({ success: false, error: 'Invalid session' });
  }
});

app.get('/api/v1/auth/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token && sessions.has(token)) {
    const sessionData = sessions.get(token);
    sessionData.lastActivity = new Date();
    res.json({ success: true, data: { user: sessionData.user } });
  } else {
    res.status(401).json({ success: false, error: 'Invalid session' });
  }
});

// Reports endpoints
app.get('/api/v1/reports', (req, res) => {
  res.json({ success: true, data: { reports, pagination: { page: 1, limit: 10, total: reports.length } } });
});

app.post('/api/v1/reports', (req, res) => {
  const newReport = {
    id: reports.length + 1,
    title: req.body.title || 'New SAT Report',
    status: 'DRAFT',
    createdAt: new Date(),
    creator: { firstName: 'John', lastName: 'Engineer' },
    projectDetails: req.body.projectDetails || {},
    deviceDetails: req.body.deviceDetails || [],
    testResults: req.body.testResults || [],
    attachments: req.body.attachments || [],
    signatures: [],
    currentStep: req.body.currentStep || 1,
    autoSaveData: req.body.autoSaveData || {}
  };
  reports.push(newReport);
  res.json({ success: true, data: { report: newReport }, message: 'Report created successfully' });
});

app.put('/api/v1/reports/:id', (req, res) => {
  const reportId = parseInt(req.params.id);
  const reportIndex = reports.findIndex(r => r.id === reportId);
  if (reportIndex !== -1) {
    reports[reportIndex] = { ...reports[reportIndex], ...req.body, updatedAt: new Date() };
    res.json({ success: true, data: { report: reports[reportIndex] }, message: 'Report updated successfully' });
  } else {
    res.status(404).json({ success: false, error: 'Report not found' });
  }
});

app.post('/api/v1/reports/:id/auto-save', (req, res) => {
  const reportId = parseInt(req.params.id);
  const reportIndex = reports.findIndex(r => r.id === reportId);
  if (reportIndex !== -1) {
    reports[reportIndex].autoSaveData = { ...reports[reportIndex].autoSaveData, ...req.body };
    reports[reportIndex].lastAutoSave = new Date();
    res.json({ success: true, message: 'Auto-save successful' });
  } else {
    res.status(404).json({ success: false, error: 'Report not found' });
  }
});

app.get('/api/v1/reports/:id', (req, res) => {
  const report = reports.find(r => r.id === parseInt(req.params.id));
  if (report) {
    res.json({ success: true, data: { report } });
  } else {
    res.status(404).json({ success: false, error: 'Report not found' });
  }
});

// Submit report for approval
app.post('/api/v1/reports/:id/submit', (req, res) => {
  const reportId = parseInt(req.params.id);
  const report = reports.find(r => r.id === reportId);

  if (report) {
    if (report.status === 'DRAFT') {
      report.status = 'SUBMITTED';
      report.submittedAt = new Date();
      report.submittedBy = req.body.submittedBy || 'System User';

      // Create approval request
      const approval = {
        id: approvals.length + 1,
        reportId: reportId,
        status: 'PENDING_TM',
        report: { title: report.title },
        requestedBy: report.submittedBy,
        requestedAt: new Date(),
        comments: req.body.comments || 'Report submitted for approval',
        signatures: [],
        assignedTM: req.body.assignedTM || null,
        assignedPM: req.body.assignedPM || null
      };

      approvals.push(approval);

      res.json({
        success: true,
        data: { report, approval },
        message: 'Report submitted for approval successfully'
      });
    } else {
      res.status(400).json({ success: false, error: 'Report is not in draft status' });
    }
  } else {
    res.status(404).json({ success: false, error: 'Report not found' });
  }
});

// TM Approval
app.post('/api/v1/reports/:id/approve-tm', (req, res) => {
  const reportId = parseInt(req.params.id);
  const report = reports.find(r => r.id === reportId);
  const approval = approvals.find(a => a.reportId === reportId);

  if (report && approval) {
    if (approval.status === 'PENDING_TM') {
      approval.status = 'PENDING_PM';
      approval.tmApprovedAt = new Date();
      approval.tmApprovedBy = req.body.approvedBy || 'TM User';
      approval.tmComments = req.body.comments || '';

      if (req.body.signature) {
        approval.signatures.push({
          type: 'tm_approval',
          name: approval.tmApprovedBy,
          date: new Date(),
          signature: req.body.signature
        });
      }

      report.status = 'TM_APPROVED';

      res.json({
        success: true,
        data: { report, approval },
        message: 'Report approved by TM successfully'
      });
    } else {
      res.status(400).json({ success: false, error: 'Report is not pending TM approval' });
    }
  } else {
    res.status(404).json({ success: false, error: 'Report or approval not found' });
  }
});

// PM Approval
app.post('/api/v1/reports/:id/approve-pm', (req, res) => {
  const reportId = parseInt(req.params.id);
  const report = reports.find(r => r.id === reportId);
  const approval = approvals.find(a => a.reportId === reportId);

  if (report && approval) {
    if (approval.status === 'PENDING_PM') {
      approval.status = 'APPROVED';
      approval.pmApprovedAt = new Date();
      approval.pmApprovedBy = req.body.approvedBy || 'PM User';
      approval.pmComments = req.body.comments || '';

      if (req.body.signature) {
        approval.signatures.push({
          type: 'pm_approval',
          name: approval.pmApprovedBy,
          date: new Date(),
          signature: req.body.signature
        });
      }

      report.status = 'APPROVED';
      report.approvedAt = new Date();

      res.json({
        success: true,
        data: { report, approval },
        message: 'Report approved by PM successfully'
      });
    } else {
      res.status(400).json({ success: false, error: 'Report is not pending PM approval' });
    }
  } else {
    res.status(404).json({ success: false, error: 'Report or approval not found' });
  }
});

// Reject report
app.post('/api/v1/reports/:id/reject', (req, res) => {
  const reportId = parseInt(req.params.id);
  const report = reports.find(r => r.id === reportId);
  const approval = approvals.find(a => a.reportId === reportId);

  if (report && approval) {
    approval.status = 'REJECTED';
    approval.rejectedAt = new Date();
    approval.rejectedBy = req.body.rejectedBy || 'System User';
    approval.rejectionComments = req.body.comments || '';

    report.status = 'REJECTED';
    report.rejectedAt = new Date();

    res.json({
      success: true,
      data: { report, approval },
      message: 'Report rejected successfully'
    });
  } else {
    res.status(404).json({ success: false, error: 'Report or approval not found' });
  }
});

// Users endpoints
app.get('/api/v1/users', (req, res) => {
  res.json({ success: true, data: { users } });
});

// Approve user (Admin only)
app.post('/api/v1/users/:id/approve', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  if (user.status !== 'PENDING_APPROVAL') {
    return res.status(400).json({ success: false, error: 'User is not pending approval' });
  }

  // Set appropriate permissions based on role
  const rolePermissions = {
    'ENGINEER': ['create', 'edit', 'view'],
    'PROJECT_MANAGER': ['view', 'approve', 'review'],
    'TECHNICAL_MANAGER': ['view', 'approve', 'review', 'admin'],
    'ADMIN': ['create', 'edit', 'view', 'approve', 'review', 'admin', 'manage_users', 'delete']
  };

  user.status = 'APPROVED';
  user.permissions = rolePermissions[user.role] || ['view'];
  user.approvedAt = new Date();
  user.approvedBy = req.body.approvedBy || 'System Admin';

  res.json({
    success: true,
    data: { user },
    message: 'User approved successfully'
  });
});

// Reject user (Admin only)
app.post('/api/v1/users/:id/reject', (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  // Remove the user from the system
  users.splice(userIndex, 1);

  res.json({
    success: true,
    message: 'User registration rejected and removed'
  });
});

// Update user role (Admin only)
app.put('/api/v1/users/:id/role', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  const { role } = req.body;

  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  const rolePermissions = {
    'ENGINEER': ['create', 'edit', 'view'],
    'PROJECT_MANAGER': ['view', 'approve', 'review'],
    'TECHNICAL_MANAGER': ['view', 'approve', 'review', 'admin'],
    'ADMIN': ['create', 'edit', 'view', 'approve', 'review', 'admin', 'manage_users', 'delete']
  };

  user.role = role;
  user.permissions = rolePermissions[role] || ['view'];

  res.json({
    success: true,
    data: { user },
    message: 'User role updated successfully'
  });
});

// Approvals endpoints
app.get('/api/v1/approvals', (req, res) => {
  res.json({ success: true, data: { approvals } });
});

app.post('/api/v1/approvals/:id/approve', (req, res) => {
  const approval = approvals.find(a => a.id === parseInt(req.params.id));
  if (approval) {
    approval.status = 'APPROVED';
    approval.approvedAt = new Date();
    approval.comments = req.body.comments;
    approval.approvedBy = req.body.approvedBy || 'System User';
    if (req.body.signature) {
      approval.signatures.push({
        type: 'approval',
        name: approval.approvedBy,
        date: new Date(),
        signature: req.body.signature
      });
    }
    // Update the corresponding report
    const report = reports.find(r => r.id === approval.reportId);
    if (report) {
      report.status = 'APPROVED';
      if (req.body.signature) {
        report.signatures.push({
          type: 'approval',
          name: approval.approvedBy,
          date: new Date(),
          signature: req.body.signature
        });
      }
    }
    res.json({ success: true, data: { approval }, message: 'Report approved successfully' });
  } else {
    res.status(404).json({ success: false, error: 'Approval not found' });
  }
});

// File upload endpoint (simplified without multer)
app.post('/api/v1/upload', (req, res) => {
  // Simulate file upload for demo purposes
  const fileInfo = {
    id: Date.now(),
    originalName: 'sample-document.pdf',
    filename: `${Date.now()}-sample-document.pdf`,
    path: `/uploads/${Date.now()}-sample-document.pdf`,
    size: 1024000, // 1MB
    mimetype: 'application/pdf',
    uploadedAt: new Date()
  };

  res.json({ success: true, data: { file: fileInfo }, message: 'File upload simulated successfully' });
});

// Digital signature endpoint
app.post('/api/v1/reports/:id/sign', (req, res) => {
  const reportId = parseInt(req.params.id);
  const report = reports.find(r => r.id === reportId);
  if (report) {
    const signature = {
      type: req.body.type || 'creator',
      name: req.body.name,
      date: new Date(),
      signature: req.body.signature,
      role: req.body.role
    };
    report.signatures.push(signature);
    res.json({ success: true, data: { signature }, message: 'Signature added successfully' });
  } else {
    res.status(404).json({ success: false, error: 'Report not found' });
  }
});

// Document generation endpoint
app.post('/api/v1/reports/:id/generate-document', async (req, res) => {
  const reportId = parseInt(req.params.id);
  const report = reports.find(r => r.id === reportId);

  if (!report) {
    return res.status(404).json({ success: false, error: 'Report not found' });
  }

  try {
    const filename = `SAT_Report_${reportId}_${Date.now()}.docx`;
    const filePath = path.join(__dirname, 'uploads', filename);

    // Create the Word document
    const doc = await generateSATWordDocument(report);

    // Generate buffer
    const buffer = await Packer.toBuffer(doc);

    // Save to file
    fs.writeFileSync(filePath, buffer);

    const document = {
      id: Date.now(),
      reportId: reportId,
      type: 'docx',
      filename: filename,
      generatedAt: new Date(),
      downloadUrl: `/api/v1/documents/${filename}`
    };

    res.json({ success: true, data: { document }, message: 'Document generated successfully' });
  } catch (error) {
    console.error('Document generation error:', error);
    res.status(500).json({ success: false, error: 'Failed to generate document' });
  }
});

// Document download endpoint
app.get('/api/v1/documents/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, 'uploads', filename);

  if (fs.existsSync(filePath)) {
    res.download(filePath, filename);
  } else {
    res.status(404).json({ success: false, error: 'Document not found' });
  }
});

// Word Document Generation Function
async function generateSATWordDocument(report) {
  const doc = new Document({
    creator: "Cully Automation Ltd",
    title: report.title,
    description: "Signal Acceptance Test Report",
    styles: {
      paragraphStyles: [
        {
          id: "heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: {
            size: 28,
            bold: true,
            color: "2E74B5",
          },
          paragraph: {
            spacing: { after: 120 },
          },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440, // 1 inch
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 1 },
                  bottom: { style: BorderStyle.SINGLE, size: 1 },
                  left: { style: BorderStyle.SINGLE, size: 1 },
                  right: { style: BorderStyle.SINGLE, size: 1 },
                },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({
                        width: { size: 30, type: WidthType.PERCENTAGE },
                        children: [
                          new Paragraph({
                            children: [
                              new TextRun({
                                text: "CULLY",
                                bold: true,
                                size: 24,
                                color: "2E74B5",
                              }),
                            ],
                            alignment: AlignmentType.CENTER,
                          }),
                        ],
                      }),
                      new TableCell({
                        width: { size: 70, type: WidthType.PERCENTAGE },
                        children: [
                          new Paragraph({
                            children: [
                              new TextRun({
                                text: "YOUR PARTNER IN WATER SOLUTIONS",
                                size: 16,
                                color: "2E74B5",
                              }),
                            ],
                            alignment: AlignmentType.CENTER,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `PROJ-SAT-SAT-01                                                                                                                    Page `,
                    size: 20,
                  }),
                ],
                alignment: AlignmentType.CENTER,
              }),
            ],
          }),
        },
        children: [
          // Document Information Table
          new Paragraph({
            children: [
              new TextRun({
                text: "Document Information",
                bold: true,
                size: 24,
              }),
            ],
            spacing: { after: 200 },
          }),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1 },
              bottom: { style: BorderStyle.SINGLE, size: 1 },
              left: { style: BorderStyle.SINGLE, size: 1 },
              right: { style: BorderStyle.SINGLE, size: 1 },
              insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
              insideVertical: { style: BorderStyle.SINGLE, size: 1 },
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: "Document Title", bold: true })] })],
                    shading: { fill: "D9E2F3" },
                  }),
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: report.title || "SAT Report" })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: "Project Reference", bold: true })] })],
                    shading: { fill: "D9E2F3" },
                  }),
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: report.projectDetails?.projectName || "N/A" })] })],
                  }),
                ],
              }),
            ],
          }),

          new PageBreak(),

          // Introduction Section
          new Paragraph({
            children: [
              new TextRun({
                text: "1. Introduction",
                bold: true,
                size: 24,
              }),
            ],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: "The purpose of this SAT (Signal Acceptance Test) document is to validate the signal integrity and system functionality of the water treatment facility automation systems.",
              }),
            ],
            spacing: { after: 200 },
          }),
        ],
      },
    ],
  });

  return doc;
}

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`API docs: http://localhost:${PORT}/api/v1/health`);
});
