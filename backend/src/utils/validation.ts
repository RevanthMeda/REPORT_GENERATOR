import Joi from 'joi';
import { UserRole, ReportStatus, ApprovalStatus } from '@prisma/client';

// User validation schemas
export const registerSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  password: Joi.string()
    .min(8)
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]'))
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'any.required': 'Password is required',
    }),
  firstName: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      'string.min': 'First name must be at least 2 characters long',
      'string.max': 'First name cannot exceed 50 characters',
      'any.required': 'First name is required',
    }),
  lastName: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      'string.min': 'Last name must be at least 2 characters long',
      'string.max': 'Last name cannot exceed 50 characters',
      'any.required': 'Last name is required',
    }),
  role: Joi.string()
    .valid(...Object.values(UserRole))
    .optional()
    .messages({
      'any.only': 'Role must be one of: CREATOR, PROJECT_MANAGER, TECHNICAL_MANAGER',
    }),
});

export const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required',
    }),
});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string()
    .required()
    .messages({
      'any.required': 'Current password is required',
    }),
  newPassword: Joi.string()
    .min(8)
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]'))
    .required()
    .messages({
      'string.min': 'New password must be at least 8 characters long',
      'string.pattern.base': 'New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'any.required': 'New password is required',
    }),
  confirmPassword: Joi.string()
    .valid(Joi.ref('newPassword'))
    .required()
    .messages({
      'any.only': 'Password confirmation does not match',
      'any.required': 'Password confirmation is required',
    }),
});

export const updateProfileSchema = Joi.object({
  firstName: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'First name must be at least 2 characters long',
      'string.max': 'First name cannot exceed 50 characters',
    }),
  lastName: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Last name must be at least 2 characters long',
      'string.max': 'Last name cannot exceed 50 characters',
    }),
  email: Joi.string()
    .email()
    .optional()
    .messages({
      'string.email': 'Please provide a valid email address',
    }),
});

// Report validation schemas
export const createReportSchema = Joi.object({
  title: Joi.string()
    .min(3)
    .max(255)
    .required()
    .messages({
      'string.min': 'Report title must be at least 3 characters long',
      'string.max': 'Report title cannot exceed 255 characters',
      'any.required': 'Report title is required',
    }),
  projectDetails: Joi.object({
    projectName: Joi.string().required(),
    projectNumber: Joi.string().required(),
    clientName: Joi.string().required(),
    siteLocation: Joi.string().required(),
    testDate: Joi.string().isoDate().required(),
    engineerName: Joi.string().required(),
    engineerSignature: Joi.string().optional(),
  }).optional(),
  deviceDetails: Joi.object({
    deviceType: Joi.string().required(),
    manufacturer: Joi.string().required(),
    model: Joi.string().required(),
    serialNumber: Joi.string().required(),
    firmwareVersion: Joi.string().optional(),
    installationDate: Joi.string().isoDate().optional(),
    commissioningDate: Joi.string().isoDate().optional(),
  }).optional(),
  testCases: Joi.array().items(
    Joi.object({
      id: Joi.string().required(),
      category: Joi.string().required(),
      testName: Joi.string().required(),
      description: Joi.string().required(),
      expectedResult: Joi.string().required(),
      actualResult: Joi.string().required(),
      status: Joi.string().valid('PASS', 'FAIL', 'N/A').required(),
      comments: Joi.string().optional(),
      attachments: Joi.array().items(Joi.string()).optional(),
    })
  ).optional(),
  observations: Joi.string().max(5000).optional(),
});

export const updateReportSchema = Joi.object({
  title: Joi.string()
    .min(3)
    .max(255)
    .optional()
    .messages({
      'string.min': 'Report title must be at least 3 characters long',
      'string.max': 'Report title cannot exceed 255 characters',
    }),
  projectDetails: Joi.object({
    projectName: Joi.string().optional(),
    projectNumber: Joi.string().optional(),
    clientName: Joi.string().optional(),
    siteLocation: Joi.string().optional(),
    testDate: Joi.string().isoDate().optional(),
    engineerName: Joi.string().optional(),
    engineerSignature: Joi.string().optional(),
  }).optional(),
  deviceDetails: Joi.object({
    deviceType: Joi.string().optional(),
    manufacturer: Joi.string().optional(),
    model: Joi.string().optional(),
    serialNumber: Joi.string().optional(),
    firmwareVersion: Joi.string().optional(),
    installationDate: Joi.string().isoDate().optional(),
    commissioningDate: Joi.string().isoDate().optional(),
  }).optional(),
  testCases: Joi.array().items(
    Joi.object({
      id: Joi.string().required(),
      category: Joi.string().required(),
      testName: Joi.string().required(),
      description: Joi.string().required(),
      expectedResult: Joi.string().required(),
      actualResult: Joi.string().required(),
      status: Joi.string().valid('PASS', 'FAIL', 'N/A').required(),
      comments: Joi.string().optional(),
      attachments: Joi.array().items(Joi.string()).optional(),
    })
  ).optional(),
  observations: Joi.string().max(5000).optional(),
  status: Joi.string()
    .valid(...Object.values(ReportStatus))
    .optional(),
});

// Approval validation schemas
export const createApprovalSchema = Joi.object({
  reportId: Joi.number().integer().positive().required(),
  approverIds: Joi.array()
    .items(Joi.number().integer().positive())
    .min(1)
    .required()
    .messages({
      'array.min': 'At least one approver is required',
      'any.required': 'Approver IDs are required',
    }),
});

export const updateApprovalSchema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(ApprovalStatus))
    .required()
    .messages({
      'any.only': 'Status must be one of: PENDING, APPROVED, REJECTED',
      'any.required': 'Approval status is required',
    }),
  comments: Joi.string().max(1000).optional(),
  signatureData: Joi.string().optional(),
});

// Query validation schemas
export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string().optional(),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
});

export const reportQuerySchema = paginationSchema.keys({
  status: Joi.string().valid(...Object.values(ReportStatus)).optional(),
  creatorId: Joi.number().integer().positive().optional(),
  search: Joi.string().max(255).optional(),
  dateFrom: Joi.string().isoDate().optional(),
  dateTo: Joi.string().isoDate().optional(),
});

// Validation helper functions
export const validateRegisterInput = (data: any) => registerSchema.validate(data);
export const validateLoginInput = (data: any) => loginSchema.validate(data);
export const validateChangePasswordInput = (data: any) => changePasswordSchema.validate(data);
export const validateUpdateProfileInput = (data: any) => updateProfileSchema.validate(data);
export const validateCreateReportInput = (data: any) => createReportSchema.validate(data);
export const validateUpdateReportInput = (data: any) => updateReportSchema.validate(data);
export const validateCreateApprovalInput = (data: any) => createApprovalSchema.validate(data);
export const validateUpdateApprovalInput = (data: any) => updateApprovalSchema.validate(data);
export const validatePaginationQuery = (data: any) => paginationSchema.validate(data);
export const validateReportQuery = (data: any) => reportQuerySchema.validate(data);
