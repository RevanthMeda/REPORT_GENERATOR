import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest, ApiResponse, CreateReportData, UpdateReportData } from '@/types';
import { requirePermission, requireOwnership } from '@/middleware/auth';
import { Permission } from '@/types';
import { asyncHandler } from '@/middleware/errorHandler';
import { validateCreateReportInput, validateUpdateReportInput } from '@/utils/validation';

const router = Router();
const prisma = new PrismaClient();

/**
 * @swagger
 * /reports:
 *   get:
 *     summary: Get reports list
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reports retrieved successfully
 */
router.get('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { page = 1, limit = 10, status, search } = req.query as any;
  const user = req.user!;
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);
  
  const where: any = {};
  
  // Role-based filtering
  if (user.role === 'CREATOR') {
    where.creatorId = user.id;
  }
  
  if (status) where.status = status;
  if (search) {
    where.title = { contains: search, mode: 'insensitive' };
  }
  
  const [reports, total] = await Promise.all([
    prisma.report.findMany({
      where,
      skip,
      take,
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        approvals: {
          include: {
            approver: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        _count: {
          select: {
            attachments: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.report.count({ where }),
  ]);
  
  const response: ApiResponse = {
    success: true,
    data: {
      reports,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
        hasNext: skip + take < total,
        hasPrev: parseInt(page) > 1,
      },
    },
  };
  
  res.json(response);
}));

/**
 * @swagger
 * /reports:
 *   post:
 *     summary: Create new report
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Report created successfully
 */
router.post('/', requirePermission(Permission.CREATE_REPORT), asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { error, value } = validateCreateReportInput(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      message: error.details[0].message,
    });
  }
  
  const reportData: CreateReportData = value;
  const user = req.user!;
  
  const report = await prisma.report.create({
    data: {
      title: reportData.title,
      creatorId: user.id,
      projectDetails: reportData.projectDetails,
      deviceDetails: reportData.deviceDetails,
      testCases: reportData.testCases,
      observations: reportData.observations,
    },
    include: {
      creator: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
  
  const response: ApiResponse = {
    success: true,
    data: { report },
    message: 'Report created successfully',
  };
  
  res.status(201).json(response);
}));

/**
 * @swagger
 * /reports/{id}:
 *   get:
 *     summary: Get report by ID
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Report retrieved successfully
 */
router.get('/:id', requireOwnership(), asyncHandler(async (req: AuthenticatedRequest, res) => {
  const reportId = parseInt(req.params.id);
  
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: {
      creator: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      approvals: {
        include: {
          approver: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
      attachments: true,
    },
  });
  
  if (!report) {
    return res.status(404).json({
      success: false,
      error: 'Report not found',
    });
  }
  
  const response: ApiResponse = {
    success: true,
    data: { report },
  };
  
  res.json(response);
}));

/**
 * @swagger
 * /reports/{id}:
 *   put:
 *     summary: Update report
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Report updated successfully
 */
router.put('/:id', requireOwnership(), asyncHandler(async (req: AuthenticatedRequest, res) => {
  const reportId = parseInt(req.params.id);
  const { error, value } = validateUpdateReportInput(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      message: error.details[0].message,
    });
  }
  
  const updateData: UpdateReportData = value;
  
  const report = await prisma.report.update({
    where: { id: reportId },
    data: {
      ...(updateData.title && { title: updateData.title }),
      ...(updateData.projectDetails && { projectDetails: updateData.projectDetails }),
      ...(updateData.deviceDetails && { deviceDetails: updateData.deviceDetails }),
      ...(updateData.testCases && { testCases: updateData.testCases }),
      ...(updateData.observations && { observations: updateData.observations }),
      ...(updateData.status && { status: updateData.status }),
    },
    include: {
      creator: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
  
  const response: ApiResponse = {
    success: true,
    data: { report },
    message: 'Report updated successfully',
  };
  
  res.json(response);
}));

export default router;
