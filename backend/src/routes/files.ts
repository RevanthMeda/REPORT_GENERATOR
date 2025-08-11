import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest, ApiResponse } from '@/types';
import { asyncHandler } from '@/middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = process.env.ALLOWED_FILE_TYPES?.split(',') || [
      'pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'gif', 'txt', 'csv', 'xlsx'
    ];
    
    const fileExt = path.extname(file.originalname).toLowerCase().slice(1);
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error(`File type .${fileExt} is not allowed`));
    }
  },
});

/**
 * @swagger
 * /files/upload:
 *   post:
 *     summary: Upload files
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Files uploaded successfully
 */
router.post('/upload', upload.array('files', 10), asyncHandler(async (req: AuthenticatedRequest, res) => {
  const files = req.files as Express.Multer.File[];
  const { reportId } = req.body;
  const user = req.user!;
  
  if (!files || files.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'No files uploaded',
    });
  }
  
  const attachments = await Promise.all(
    files.map(file =>
      prisma.attachment.create({
        data: {
          reportId: parseInt(reportId),
          filename: file.filename,
          originalName: file.originalname,
          filePath: file.path,
          mimeType: file.mimetype,
          fileSize: file.size,
          uploadedBy: user.id,
        },
      })
    )
  );
  
  const response: ApiResponse = {
    success: true,
    data: { attachments },
    message: 'Files uploaded successfully',
  };
  
  res.json(response);
}));

/**
 * @swagger
 * /files/{id}:
 *   get:
 *     summary: Download file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: File downloaded successfully
 */
router.get('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const fileId = parseInt(req.params.id);
  
  const attachment = await prisma.attachment.findUnique({
    where: { id: fileId },
  });
  
  if (!attachment) {
    return res.status(404).json({
      success: false,
      error: 'File not found',
    });
  }
  
  res.download(attachment.filePath, attachment.originalName);
}));

export default router;
