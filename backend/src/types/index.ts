import { Request } from 'express';
import { UserRole, ReportStatus, ApprovalStatus, NotificationType } from '@prisma/client';

// User Types
export interface UserPayload {
  id: number;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
}

export interface AuthenticatedRequest extends Request {
  user?: UserPayload;
}

export interface RegisterUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
}

export interface LoginUserDto {
  email: string;
  password: string;
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: UserRole;
  isActive?: boolean;
}

// Report Types
export interface CreateReportDto {
  title: string;
  projectDetails?: ProjectDetails;
  deviceDetails?: DeviceDetails;
  testCases?: TestCase[];
  observations?: string;
}

export interface UpdateReportDto {
  title?: string;
  projectDetails?: ProjectDetails;
  deviceDetails?: DeviceDetails;
  testCases?: TestCase[];
  observations?: string;
  status?: ReportStatus;
}

export interface ProjectDetails {
  projectName: string;
  projectNumber: string;
  clientName: string;
  siteLocation: string;
  testDate: string;
  engineerName: string;
  engineerSignature?: string;
}

export interface DeviceDetails {
  deviceType: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  firmwareVersion?: string;
  installationDate?: string;
  commissioningDate?: string;
}

export interface TestCase {
  id: string;
  category: string;
  testName: string;
  description: string;
  expectedResult: string;
  actualResult: string;
  status: 'PASS' | 'FAIL' | 'N/A';
  comments?: string;
  attachments?: string[];
}

// Approval Types
export interface CreateApprovalDto {
  reportId: number;
  approverIds: number[];
}

export interface UpdateApprovalDto {
  status: ApprovalStatus;
  comments?: string;
  signatureData?: string;
}

export interface ApprovalWithDetails {
  id: number;
  reportId: number;
  approverId: number;
  status: ApprovalStatus;
  signatureData?: string;
  comments?: string;
  approvedAt?: Date;
  createdAt: Date;
  approver: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
  };
  report: {
    id: number;
    title: string;
    status: ReportStatus;
    createdAt: Date;
  };
}

// File Types
export interface FileUploadDto {
  reportId: number;
  files: Express.Multer.File[];
}

export interface AttachmentResponse {
  id: number;
  filename: string;
  originalName: string;
  mimeType?: string;
  fileSize?: number;
  uploadedBy: number;
  createdAt: Date;
}

// Notification Types
export interface CreateNotificationDto {
  userId: number;
  type: NotificationType;
  title: string;
  message?: string;
  data?: any;
}

export interface NotificationResponse {
  id: number;
  type: NotificationType;
  title: string;
  message?: string;
  data?: any;
  isRead: boolean;
  createdAt: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Query Types
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ReportQuery extends PaginationQuery {
  status?: ReportStatus;
  creatorId?: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface UserQuery extends PaginationQuery {
  role?: UserRole;
  isActive?: boolean;
  search?: string;
}

// JWT Types
export interface JwtPayload {
  userId: number;
  email: string;
  role: UserRole;
  type: 'access' | 'refresh';
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

// Email Types
export interface EmailOptions {
  to: string | string[];
  subject: string;
  template: string;
  data: any;
  attachments?: EmailAttachment[];
}

export interface EmailAttachment {
  filename: string;
  path?: string;
  content?: Buffer;
  contentType?: string;
}

// Document Generation Types
export interface DocumentGenerationOptions {
  reportId: number;
  includeSignatures?: boolean;
  format?: 'docx' | 'pdf';
  template?: string;
}

export interface GeneratedDocument {
  filename: string;
  buffer: Buffer;
  mimeType: string;
}

// Error Types
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Permission Types
export enum Permission {
  CREATE_REPORT = 'create_report',
  EDIT_OWN_REPORT = 'edit_own_report',
  EDIT_ANY_REPORT = 'edit_any_report',
  VIEW_OWN_REPORTS = 'view_own_reports',
  VIEW_ALL_REPORTS = 'view_all_reports',
  DELETE_OWN_REPORT = 'delete_own_report',
  DELETE_ANY_REPORT = 'delete_any_report',
  APPROVE_REPORTS = 'approve_reports',
  MANAGE_USERS = 'manage_users',
  SYSTEM_ADMIN = 'system_admin',
  UPLOAD_FILES = 'upload_files',
  DOWNLOAD_FILES = 'download_files',
}

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.CREATOR]: [
    Permission.CREATE_REPORT,
    Permission.EDIT_OWN_REPORT,
    Permission.VIEW_OWN_REPORTS,
    Permission.DELETE_OWN_REPORT,
    Permission.UPLOAD_FILES,
    Permission.DOWNLOAD_FILES,
  ],
  [UserRole.PROJECT_MANAGER]: [
    Permission.CREATE_REPORT,
    Permission.EDIT_OWN_REPORT,
    Permission.VIEW_OWN_REPORTS,
    Permission.VIEW_ALL_REPORTS,
    Permission.DELETE_OWN_REPORT,
    Permission.APPROVE_REPORTS,
    Permission.UPLOAD_FILES,
    Permission.DOWNLOAD_FILES,
  ],
  [UserRole.TECHNICAL_MANAGER]: [
    Permission.CREATE_REPORT,
    Permission.EDIT_OWN_REPORT,
    Permission.EDIT_ANY_REPORT,
    Permission.VIEW_OWN_REPORTS,
    Permission.VIEW_ALL_REPORTS,
    Permission.DELETE_OWN_REPORT,
    Permission.DELETE_ANY_REPORT,
    Permission.APPROVE_REPORTS,
    Permission.MANAGE_USERS,
    Permission.SYSTEM_ADMIN,
    Permission.UPLOAD_FILES,
    Permission.DOWNLOAD_FILES,
  ],
};
