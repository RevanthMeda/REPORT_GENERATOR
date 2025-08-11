import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, RegisterUserDto, LoginUserDto, ApiResponse } from '@/types';
import { AuthService } from '@/services/authService';
import { asyncHandler } from '@/middleware/errorHandler';
import { validateRegisterInput, validateLoginInput, validateChangePasswordInput } from '@/utils/validation';

export class AuthController {
  /**
   * Register a new user
   */
  static register = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // Validate input
    const { error, value } = validateRegisterInput(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: error.details[0].message,
      });
    }

    const userData: RegisterUserDto = value;
    const result = await AuthService.register(userData);

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const response: ApiResponse = {
      success: true,
      data: {
        user: result.user,
        accessToken: result.tokens.accessToken,
      },
      message: 'User registered successfully',
    };

    res.status(201).json(response);
  });

  /**
   * Login user
   */
  static login = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // Validate input
    const { error, value } = validateLoginInput(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: error.details[0].message,
      });
    }

    const loginData: LoginUserDto = value;
    const result = await AuthService.login(loginData);

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const response: ApiResponse = {
      success: true,
      data: {
        user: result.user,
        accessToken: result.tokens.accessToken,
      },
      message: 'Login successful',
    };

    res.status(200).json(response);
  });

  /**
   * Refresh access token
   */
  static refreshToken = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token required',
        message: 'Please login again',
      });
    }

    const tokens = await AuthService.refreshToken(refreshToken);

    // Set new refresh token as httpOnly cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const response: ApiResponse = {
      success: true,
      data: {
        accessToken: tokens.accessToken,
      },
      message: 'Token refreshed successfully',
    };

    res.status(200).json(response);
  });

  /**
   * Logout user
   */
  static logout = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // Clear refresh token cookie
    res.clearCookie('refreshToken');

    const response: ApiResponse = {
      success: true,
      message: 'Logout successful',
    };

    res.status(200).json(response);
  });

  /**
   * Get current user profile
   */
  static getProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'Please login to access your profile',
      });
    }

    const user = await AuthService.getUserProfile(req.user.id);

    const response: ApiResponse = {
      success: true,
      data: { user },
      message: 'Profile retrieved successfully',
    };

    res.status(200).json(response);
  });

  /**
   * Update user profile
   */
  static updateProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'Please login to update your profile',
      });
    }

    const { firstName, lastName, email } = req.body;
    const user = await AuthService.updateProfile(req.user.id, {
      firstName,
      lastName,
      email,
    });

    const response: ApiResponse = {
      success: true,
      data: { user },
      message: 'Profile updated successfully',
    };

    res.status(200).json(response);
  });

  /**
   * Change password
   */
  static changePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'Please login to change your password',
      });
    }

    // Validate input
    const { error, value } = validateChangePasswordInput(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: error.details[0].message,
      });
    }

    const { currentPassword, newPassword } = value;
    await AuthService.changePassword(req.user.id, currentPassword, newPassword);

    const response: ApiResponse = {
      success: true,
      message: 'Password changed successfully',
    };

    res.status(200).json(response);
  });

  /**
   * Validate user credentials
   */
  static validateCredentials = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'Please login to validate credentials',
      });
    }

    const { password } = req.body;
    if (!password) {
      return res.status(400).json({
        success: false,
        error: 'Password required',
        message: 'Please provide your password',
      });
    }

    const isValid = await AuthService.validateCredentials(req.user.id, password);

    const response: ApiResponse = {
      success: true,
      data: { isValid },
      message: isValid ? 'Credentials valid' : 'Invalid credentials',
    };

    res.status(200).json(response);
  });
}
