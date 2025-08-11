// User Types
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export enum UserRole {
  CREATOR = 'CREATOR',
  PROJECT_MANAGER = 'PROJECT_MANAGER',
  TECHNICAL_MANAGER = 'TECHNICAL_MANAGER',
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// Report Types
export interface Report {
  id: number;
  title: string;
  creatorId: number;
  status: ReportStatus;
  projectDetails?: ProjectDetails;
  deviceDetails?: DeviceDetails;
  testCases?: TestCase[];
  observations?: string;
  documentPath?: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  completedAt?: string;
  creator?: User;
  approvals?: Approval[];
  attachments?: Attachment[];
}

export enum ReportStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED',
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
  status: TestStatus;
  comments?: string;
  attachments?: string[];
}

export enum TestStatus {
  PASS = 'PASS',
  FAIL = 'FAIL',
  NA = 'N/A',
}

export interface CreateReportData {
  title: string;
  projectDetails?: ProjectDetails;
  deviceDetails?: DeviceDetails;
  testCases?: TestCase[];
  observations?: string;
}

export interface UpdateReportData extends Partial<CreateReportData> {
  status?: ReportStatus;
}

// Approval Types
export interface Approval {
  id: number;
  reportId: number;
  approverId: number;
  status: ApprovalStatus;
  signatureData?: string;
  comments?: string;
  approvedAt?: string;
  createdAt: string;
  approver?: User;
  report?: Report;
}

export enum ApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface CreateApprovalData {
  reportId: number;
  approverIds: number[];
}

export interface UpdateApprovalData {
  status: ApprovalStatus;
  comments?: string;
  signatureData?: string;
}

// File Types
export interface Attachment {
  id: number;
  reportId: number;
  filename: string;
  originalName: string;
  mimeType?: string;
  fileSize?: number;
  uploadedBy: number;
  createdAt: string;
  uploader?: User;
}

// Notification Types
export interface Notification {
  id: number;
  userId: number;
  type: NotificationType;
  title: string;
  message?: string;
  data?: any;
  isRead: boolean;
  createdAt: string;
}

export enum NotificationType {
  REPORT_SUBMITTED = 'REPORT_SUBMITTED',
  APPROVAL_REQUEST = 'APPROVAL_REQUEST',
  REPORT_APPROVED = 'REPORT_APPROVED',
  REPORT_REJECTED = 'REPORT_REJECTED',
  COMMENT_ADDED = 'COMMENT_ADDED',
  SYSTEM_ANNOUNCEMENT = 'SYSTEM_ANNOUNCEMENT',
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
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ReportFilters extends PaginationParams {
  status?: ReportStatus;
  creatorId?: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface UserFilters extends PaginationParams {
  role?: UserRole;
  isActive?: boolean;
  search?: string;
}

// Form Types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'select' | 'textarea' | 'date' | 'file';
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  validation?: any;
}

// UI Types
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export interface BadgeProps {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
}

// Dashboard Types
export interface DashboardStats {
  totalReports: number;
  draftReports: number;
  pendingApprovals: number;
  completedReports: number;
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: 'report_created' | 'report_submitted' | 'report_approved' | 'report_rejected';
  title: string;
  description: string;
  timestamp: string;
  user?: User;
  report?: Report;
}

// Route Types
export interface RouteConfig {
  path: string;
  component: React.ComponentType;
  exact?: boolean;
  protected?: boolean;
  roles?: UserRole[];
  title?: string;
}

// Error Types
export interface AppError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: any;
}

// Theme Types
export interface ThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
  };
  fonts: {
    sans: string;
    mono: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
}
