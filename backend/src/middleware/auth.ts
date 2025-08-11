import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest, UserPayload, Permission, ROLE_PERMISSIONS } from '@/types';
import { verifyAccessToken, extractTokenFromHeader } from '@/utils/jwt';
import { logger } from '@/utils/logger';

const prisma = new PrismaClient();

/**
 * Authentication middleware - verifies JWT token and attaches user to request
 */
export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Extract token from Authorization header
    const token = extractTokenFromHeader(req.headers.authorization);
    
    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Access token required',
        message: 'Please provide a valid access token in the Authorization header',
      });
      return;
    }

    // Verify token
    const decoded = verifyAccessToken(token);
    
    // Get user from database to ensure they still exist and are active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      res.status(401).json({
        success: false,
        error: 'User not found',
        message: 'The user associated with this token no longer exists',
      });
      return;
    }

    if (!user.isActive) {
      res.status(401).json({
        success: false,
        error: 'Account deactivated',
        message: 'Your account has been deactivated. Please contact an administrator',
      });
      return;
    }

    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    };

    next();
  } catch (error) {
    logger.error('Authentication middleware error:', error);
    res.status(401).json({
      success: false,
      error: 'Invalid token',
      message: 'The provided access token is invalid or expired',
    });
  }
};

/**
 * Authorization middleware factory - checks if user has required permission
 */
export const requirePermission = (permission: Permission) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'You must be authenticated to access this resource',
      });
      return;
    }

    const userPermissions = ROLE_PERMISSIONS[req.user.role];
    
    if (!userPermissions.includes(permission)) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        message: `You don't have permission to perform this action. Required: ${permission}`,
      });
      return;
    }

    next();
  };
};

/**
 * Role-based authorization middleware
 */
export const requireRole = (roles: string | string[]) => {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'You must be authenticated to access this resource',
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: 'Insufficient role',
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}`,
      });
      return;
    }

    next();
  };
};

/**
 * Resource ownership middleware - checks if user owns the resource
 */
export const requireOwnership = (resourceIdParam: string = 'id', userIdField: string = 'creatorId') => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'You must be authenticated to access this resource',
      });
      return;
    }

    try {
      const resourceId = parseInt(req.params[resourceIdParam]);
      
      if (isNaN(resourceId)) {
        res.status(400).json({
          success: false,
          error: 'Invalid resource ID',
          message: 'The provided resource ID is not valid',
        });
        return;
      }

      // For reports, check ownership
      if (req.route.path.includes('reports')) {
        const report = await prisma.report.findUnique({
          where: { id: resourceId },
          select: { creatorId: true },
        });

        if (!report) {
          res.status(404).json({
            success: false,
            error: 'Resource not found',
            message: 'The requested resource does not exist',
          });
          return;
        }

        // Allow access if user is owner or has elevated permissions
        const hasElevatedPermissions = ROLE_PERMISSIONS[req.user.role].includes(Permission.VIEW_ALL_REPORTS);
        
        if (report.creatorId !== req.user.id && !hasElevatedPermissions) {
          res.status(403).json({
            success: false,
            error: 'Access denied',
            message: 'You can only access your own resources',
          });
          return;
        }
      }

      next();
    } catch (error) {
      logger.error('Ownership middleware error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while checking resource ownership',
      });
    }
  };
};

/**
 * Optional authentication middleware - attaches user if token is provided but doesn't require it
 */
export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);
    
    if (token) {
      try {
        const decoded = verifyAccessToken(token);
        
        const user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            isActive: true,
          },
        });

        if (user && user.isActive) {
          req.user = {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
          };
        }
      } catch (error) {
        // Token is invalid, but we don't throw an error since auth is optional
        logger.warn('Optional auth failed:', error);
      }
    }

    next();
  } catch (error) {
    logger.error('Optional auth middleware error:', error);
    next(); // Continue without authentication
  }
};
