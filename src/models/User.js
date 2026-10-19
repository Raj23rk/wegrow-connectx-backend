import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  title: {
    type: String,
    default: 'Team Member'
  },
  department: {
    type: String,
    default: 'General'
  },
  empId: {
    type: String,
    default: ''
  },
  brands: {
    type: [String],
    enum: ['wegrow', 'skillcampus', 'bschool'],
    default: ['wegrow']
  },
  role: {
    type: String,
    enum: ['admin', 'member'],
    default: 'member'
  },
  phone: {
    type: String,
    default: ''
  },
  branch: {
    type: String,
    default: ''
  },
  baseSalary: {
    type: Number,
    default: 0
  },
  dateOfJoining: {
    type: String,
    default: ''
  },
  staffRole: {
    type: String,
    default: 'EMPLOYEE'
  },
  color: {
    type: String,
    default: '#5B5FC7'
  },
  avatar: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['available', 'busy', 'dnd', 'away', 'brb', 'offline'],
    default: 'available'
  },
  statusMessage: {
    type: String,
    default: ''
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export const User = mongoose.model('User', userSchema);
