import mongoose from 'mongoose';

const fileAssetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    default: 0
  },
  type: {
    type: String,
    default: ''
  },
  url: {
    type: String,
    required: true
  },
  brandId: {
    type: String,
    enum: ['wegrow', 'skillcampus', 'bschool', 'shared'],
    default: 'shared'
  },
  channelId: {
    type: String,
    default: null
  },
  uploader: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

export const FileAsset = mongoose.model('FileAsset', fileAssetSchema);
