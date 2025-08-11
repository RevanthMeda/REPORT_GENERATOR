import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest, ApiResponse } from '@/types';
import { asyncHandler } from '@/middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: Get user notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully
 */
router.get('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const { page = 1, limit = 20, unreadOnly } = req.query as any;
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);
  
  const where: any = { userId: user.id };
  if (unreadOnly === 'true') {
    where.isRead = false;
  }
  
  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({
      where: { userId: user.id, isRead: false },
    }),
  ]);
  
  const response: ApiResponse = {
    success: true,
    data: {
      notifications,
      unreadCount,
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
 * /notifications/{id}/read:
 *   put:
 *     summary: Mark notification as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notification marked as read
 */
router.put('/:id/read', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const notificationId = parseInt(req.params.id);
  const user = req.user!;
  
  const notification = await prisma.notification.update({
    where: {
      id: notificationId,
      userId: user.id,
    },
    data: { isRead: true },
  });
  
  const response: ApiResponse = {
    success: true,
    data: { notification },
    message: 'Notification marked as read',
  };
  
  res.json(response);
}));

/**
 * @swagger
 * /notifications/read-all:
 *   put:
 *     summary: Mark all notifications as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read
 */
router.put('/read-all', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  
  await prisma.notification.updateMany({
    where: {
      userId: user.id,
      isRead: false,
    },
    data: { isRead: true },
  });
  
  const response: ApiResponse = {
    success: true,
    message: 'All notifications marked as read',
  };
  
  res.json(response);
}));

export default router;
