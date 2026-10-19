import express from 'express';
import { Activity } from '../models/Activity.js';
import { protect } from '../middleware/auth.js';
import { sendEmailNotification } from '../services/resendService.js';

const router = express.Router();

// @route   GET /api/activity
router.get('/', protect, async (req, res) => {
  try {
    const { type, unreadOnly } = req.query;
    const filter = { userId: req.user._id };

    if (type && type !== 'all') {
      filter.type = type;
    }

    if (unreadOnly === 'true') {
      filter.isRead = false;
    }

    const activities = await Activity.find(filter)
      .populate('actor', 'name email title department avatar color')
      .sort({ createdAt: -1 })
      .limit(100);

    const unreadCount = await Activity.countDocuments({ userId: req.user._id, isRead: false });

    res.json({ success: true, activities, unreadCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/activity/:id/read
router.put('/:id/read', protect, async (req, res) => {
  try {
    const activity = await Activity.findOne({ _id: req.params.id, userId: req.user._id });
    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    activity.isRead = true;
    await activity.save();

    res.json({ success: true, activity });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/activity/read-all
router.put('/read-all', protect, async (req, res) => {
  try {
    await Activity.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All activities marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
// @route   POST /api/activity/notify-email
router.post('/notify-email', protect, async (req, res) => {
  try {
    const { to, subject, html, text } = req.body;
    if (!to || !subject) {
      return res.status(400).json({ success: false, message: 'Recipient and subject are required' });
    }

    const result = await sendEmailNotification({ to, subject, html, text });
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
