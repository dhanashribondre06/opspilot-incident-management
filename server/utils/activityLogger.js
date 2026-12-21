
import AuditLog from '../models/AuditLog.js';
import Notification from '../models/Notification.js';

export async function logActivity({
  user,
  action,
  entityType,
  entityId,
  entityName,
  details = ''
}) {
  try {
    await AuditLog.create({
      actor: user._id,
      actorName: user.name,
      action,
      entityType,
      entityId: String(entityId || ''),
      entityName,
      details,
      createdBy: user._id
    });
  } catch (error) {
    console.error('Audit log error:', error.message);
  }
}

export async function createNotification({
  userId,
  title,
  message,
  type = 'info',
  relatedId = '',
  relatedType = ''
}) {
  try {
    await Notification.create({
      createdBy: userId,
      title,
      message,
      type,
      relatedId: String(relatedId),
      relatedType
    });
  } catch (error) {
    console.error('Notification creation error:', error.message);
  }
}
