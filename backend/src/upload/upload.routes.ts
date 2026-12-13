import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { cloudinary } from '../config/cloudinary';
import { authMiddleware } from '../middleware/auth.middleware';
import { UserRole } from '../database/entities';

const router = Router();

// Store files in memory — stream directly to Cloudinary, nothing written to disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

/**
 * POST /api/upload/event-image
 * Admin only. Accepts a single image file in the "image" field.
 * Returns { url } — the Cloudinary secure URL.
 * 
 * Note: If Cloudinary is not configured, this endpoint will return an error.
 * Image uploads are optional - events can be created without images.
 */
router.post(
  '/event-image',
  authMiddleware.authenticate,
  authMiddleware.requireRole(UserRole.ADMIN),
  upload.single('image'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: { code: 'NO_FILE', message: 'No image file provided' } });
        return;
      }

      // Check if Cloudinary is configured
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
        res.status(503).json({ 
          error: { 
            code: 'SERVICE_UNAVAILABLE', 
            message: 'Image upload service is not configured. You can still create events without images.' 
          } 
        });
        return;
      }

      // Upload buffer to Cloudinary via upload_stream
      const url = await new Promise<string>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'event-booking',
            transformation: [
              { width: 1200, height: 630, crop: 'fill', gravity: 'auto' },
              { quality: 'auto', fetch_format: 'auto' },
            ],
          },
          (err, result) => {
            if (err || !result) return reject(err ?? new Error('Upload failed'));
            resolve(result.secure_url);
          },
        );
        stream.end(req.file!.buffer);
      });

      res.status(201).json({ message: 'Image uploaded successfully', url });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
