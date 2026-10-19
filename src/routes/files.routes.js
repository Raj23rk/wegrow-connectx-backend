import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { FileAsset } from '../models/FileAsset.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Ensure uploads folder exists
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    cb(null, `${basename}_${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB
});

// @route   GET /api/files
router.get('/', protect, async (req, res) => {
  try {
    const { brandId, search } = req.query;
    const filter = {};

    if (brandId && brandId !== 'all') {
      filter.$or = [{ brandId }, { brandId: 'shared' }];
    }

    if (search) {
      filter.name = new RegExp(search, 'i');
    }

    const files = await FileAsset.find(filter)
      .populate('uploader', 'name email title department avatar color')
      .sort({ createdAt: -1 });

    res.json({ success: true, files });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/files/upload
router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const { brandId, channelId } = req.body;
    const fileUrl = `/uploads/${req.file.filename}`;

    const fileAsset = await FileAsset.create({
      name: req.file.originalname,
      size: req.file.size,
      type: req.file.mimetype,
      url: fileUrl,
      brandId: brandId || 'shared',
      channelId: channelId || null,
      uploader: req.user._id
    });

    const populated = await FileAsset.findById(fileAsset._id)
      .populate('uploader', 'name email title department avatar color');

    res.status(201).json({ success: true, file: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
