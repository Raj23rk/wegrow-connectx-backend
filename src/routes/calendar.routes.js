import express from 'express';
import { CalendarEvent } from '../models/CalendarEvent.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/calendar
// Get calendar events
router.get('/', protect, async (req, res) => {
  try {
    const { start, end, brandId } = req.query;
    const filter = {};

    if (start && end) {
      filter.start = { $gte: new Date(start) };
      filter.end = { $lte: new Date(end) };
    }

    if (brandId && brandId !== 'all') {
      filter.$or = [{ brandId: 'all' }, { brandId }];
    }

    const events = await CalendarEvent.find(filter)
      .populate('organizer', 'name email title department avatar color')
      .populate('attendees.user', 'name email title department avatar color')
      .sort({ start: 1 });

    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/calendar
// Create meeting / event
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, start, end, location, meetingLink, brandId, attendeeIds } = req.body;

    if (!title || !start || !end) {
      return res.status(400).json({ success: false, message: 'Title, start time and end time are required' });
    }

    const attendees = (attendeeIds || []).map(id => ({
      user: id,
      status: id.toString() === req.user._id.toString() ? 'accepted' : 'pending'
    }));

    // If organizer not in attendees, add them as accepted
    if (!attendees.some(a => a.user.toString() === req.user._id.toString())) {
      attendees.push({
        user: req.user._id,
        status: 'accepted'
      });
    }

    const event = await CalendarEvent.create({
      title: title.trim(),
      description: description || '',
      start: new Date(start),
      end: new Date(end),
      location: location || 'WeGrow ConnectX Meet',
      meetingLink: meetingLink || `https://meet.wegrow.in/room-${Math.random().toString(36).substring(2, 9)}`,
      brandId: brandId || 'all',
      organizer: req.user._id,
      attendees
    });

    const populated = await CalendarEvent.findById(event._id)
      .populate('organizer', 'name email title department avatar color')
      .populate('attendees.user', 'name email title department avatar color');

    const io = req.app.get('io');
    if (io) {
      io.emit('calendar:event:new', populated);
    }

    res.status(201).json({ success: true, event: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/calendar/:id/rsvp
// Respond to meeting invite
router.put('/:id/rsvp', protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'tentative', 'declined'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be accepted, tentative, or declined' });
    }

    const event = await CalendarEvent.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const attendeeIndex = event.attendees.findIndex(a => a.user.toString() === req.user._id.toString());
    if (attendeeIndex > -1) {
      event.attendees[attendeeIndex].status = status;
    } else {
      event.attendees.push({
        user: req.user._id,
        status
      });
    }

    await event.save();

    const populated = await CalendarEvent.findById(event._id)
      .populate('organizer', 'name email title department avatar color')
      .populate('attendees.user', 'name email title department avatar color');

    const io = req.app.get('io');
    if (io) {
      io.emit('calendar:event:updated', populated);
    }

    res.json({ success: true, event: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/calendar/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const event = await CalendarEvent.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only meeting organizer can cancel this event' });
    }

    await event.deleteOne();

    const io = req.app.get('io');
    if (io) {
      io.emit('calendar:event:deleted', { eventId: req.params.id });
    }

    res.json({ success: true, message: 'Meeting cancelled' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
