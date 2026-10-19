import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Channel } from '../models/Channel.js';
import { Message } from '../models/Message.js';
import { FileAsset } from '../models/FileAsset.js';
import { CalendarEvent } from '../models/CalendarEvent.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Apply protect and requireAdmin to all admin routes
router.use(protect, requireAdmin);

// @route   GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/admin/users
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, title, department, empId, brands, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password,
      title: title || 'Team Member',
      department: department || 'General',
      empId: empId || `WG-${Math.floor(1000 + Math.random() * 9000)}`,
      brands: brands && brands.length ? brands : ['wegrow'],
      role: role || 'member'
    });

    res.status(201).json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/users/:id
router.put('/users/:id', async (req, res) => {
  try {
    const { name, title, department, empId, brands, role, status } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name.trim();
    if (title) user.title = title;
    if (department) user.department = department;
    if (empId) user.empId = empId;
    if (brands) user.brands = brands;
    if (role) user.role = role;
    if (status) user.status = status;

    await user.save();

    res.json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/admin/users/:id/reset-password
router.post('/users/:id/reset-password', async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own admin account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await user.deleteOne();
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [userCount, channelCount, messageCount, fileCount, eventCount] = await Promise.all([
      User.countDocuments(),
      Channel.countDocuments(),
      Message.countDocuments(),
      FileAsset.countDocuments(),
      CalendarEvent.countDocuments()
    ]);

    res.json({
      success: true,
      stats: {
        users: userCount,
        channels: channelCount,
        messages: messageCount,
        files: fileCount,
        events: eventCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
