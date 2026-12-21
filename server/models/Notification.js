
import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['critical', 'service_down', 'resolved', 'info'],
    default: 'info'
  },
  relatedId: { type: String, default: '' },
  relatedType: { type: String, default: '' },
  read: { type: Boolean, default: false },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

notificationSchema.index({ createdBy: 1, read: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
