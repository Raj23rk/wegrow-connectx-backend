import express from 'express';
import { Brand } from '../models/Brand.js';
import { Channel } from '../models/Channel.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/brands
router.get('/', protect, async (req, res) => {
  try {
    const brands = await Brand.find().sort({ id: 1 });
    const channels = await Channel.find().sort({ name: 1 });

    const brandTree = brands.map(b => {
      const bChannels = channels.filter(c => c.brandId === b.id);
      return {
        ...b.toObject(),
        channels: bChannels
      };
    });

    res.json({ success: true, brands: brandTree });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
