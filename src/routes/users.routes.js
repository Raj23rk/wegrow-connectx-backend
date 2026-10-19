import express from 'express';
import { User } from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/users
router.get('/', protect, async (req, res) => {
  try {
    const { search, brand, department, branch } = req.query;
    const filter = {};

    if (brand && brand !== 'all') {
      filter.brands = brand;
    }

    if (department && department !== 'all') {
      filter.department = new RegExp(department, 'i');
    }

    if (branch && branch !== 'all') {
      filter.branch = new RegExp(branch, 'i');
    }

    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { title: new RegExp(search, 'i') },
        { department: new RegExp(search, 'i') },
        { empId: new RegExp(search, 'i') },
        { branch: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }

    const users = await User.find(filter).select('-password').sort({ name: 1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/users/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/users/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, title, department, statusMessage, avatar } = req.body;

    if (name) req.user.name = name.trim();
    if (title) req.user.title = title;
    if (department) req.user.department = department;
    if (statusMessage !== undefined) req.user.statusMessage = statusMessage;
    if (avatar) req.user.avatar = avatar;

    await req.user.save();

    res.json({ success: true, user: req.user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/users/status
router.put('/status', protect, async (req, res) => {
  try {
    const { status, statusMessage } = req.body;
    if (status) req.user.status = status;
    if (statusMessage !== undefined) req.user.statusMessage = statusMessage;
    req.user.lastActive = new Date();

    await req.user.save();

    res.json({ success: true, user: req.user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
