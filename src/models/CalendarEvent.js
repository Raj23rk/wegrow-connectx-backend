import mongoose from 'mongoose';

const attendeeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['accepted', 'tentative', 'declined', 'pending'],
    default: 'pending'
  }
}, { _id: false });

const calendarEventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  start: {
    type: Date,
    required: true
  },
  end: {
    type: Date,
    required: true
  },
  location: {
    type: String,
    default: 'WeGrow ConnectX Meet'
  },
  meetingLink: {
    type: String,
    default: ''
  },
  brandId: {
    type: String,
    enum: ['wegrow', 'skillcampus', 'bschool', 'all'],
    default: 'all'
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  attendees: [attendeeSchema]
}, {
  timestamps: true
});

calendarEventSchema.index({ start: 1, end: 1 });

export const CalendarEvent = mongoose.model('CalendarEvent', calendarEventSchema);
