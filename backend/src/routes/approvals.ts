import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest, ApiResponse } from '@/types';
import { requirePermission } from '@/middleware/auth';
import { Permission } from '@/types';
import { asyncHandler } from '@/middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

/**
 * @swagger
 * /approvals:
 *   get:
 *     summary: Get pending approvals
 *     tags: [Approvals]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Approvals retrieved successfully
 */
router.get('/', requirePermission(Permission.APPROVE_REPORTS), asyncHandler(async (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  
  const approvals = await prisma.approval.findMany({
    where: {
      approverId: user.id,
      status: 'PENDING',
    },
    include: {
      report: {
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
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  
  const response: ApiResponse = {
    success: true,
    data: { approvals },
  };
  
  res.json(response);
}));

/**
 * @swagger
 * /approvals/{id}/approve:
 *   post:
 *     summary: Approve report
 *     tags: [Approvals]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Report approved successfully
 */
router.post('/:id/approve', requirePermission(Permission.APPROVE_REPORTS), asyncHandler(async (req: AuthenticatedRequest, res) => {
  const approvalId = parseInt(req.params.id);
  const { comments, signatureData } = req.body;
  
  const approval = await prisma.approval.update({
    where: { id: approvalId },
    data: {
      status: 'APPROVED',
      comments,
      signatureData,
      approvedAt: new Date(),
    },
    include: {
      report: true,
    },
  });
  
  // Update report status
  await prisma.report.update({
    where: { id: approval.reportId },
    data: { status: 'APPROVED' },
  });
  
  const response: ApiResponse = {
    success: true,
    data: { approval },
    message: 'Report approved successfully',
  };
  
  res.json(response);
}));

/**
 * @swagger
 * /approvals/{id}/reject:
 *   post:
 *     summary: Reject report
 *     tags: [Approvals]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Report rejected successfully
 */
router.post('/:id/reject', requirePermission(Permission.APPROVE_REPORTS), asyncHandler(async (req: AuthenticatedRequest, res) => {
  const approvalId = parseInt(req.params.id);
  const { comments } = req.body;
  
  const approval = await prisma.approval.update({
    where: { id: approvalId },
    data: {
      status: 'REJECTED',
      comments,
      approvedAt: new Date(),
    },
    include: {
      report: true,
    },
  });
  
  // Update report status
  await prisma.report.update({
    where: { id: approval.reportId },
    data: { status: 'REJECTED' },
  });
  
  const response: ApiResponse = {
    success: true,
    data: { approval },
    message: 'Report rejected successfully',
  };
  
  res.json(response);
}));

export default router;
