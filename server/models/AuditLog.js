
import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  actorName: { type: String, default: 'System' },
  action: {
    type: String,
    enum: ['created', 'updated', 'deleted'],
    required: true
  },
  entityType: {
    type: String,
    enum: ['service', 'incident'],
    required: true
  },
  entityId: { type: String, default: '' },
  entityName: { type: String, required: true },
  details: { type: String, default: '' },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

auditLogSchema.index({ createdBy: 1, createdAt: -1 });

export default mongoose.model('AuditLog', auditLogSchema);
