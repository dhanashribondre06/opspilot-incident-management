
import Incident from '../models/Incident.js';
import Service from '../models/Service.js';
import { logActivity, createNotification } from '../utils/activityLogger.js';

const allowedSeverity = ['critical', 'high', 'medium', 'low'];
const allowedStatus = ['open', 'investigating', 'monitoring', 'resolved'];

export async function listIncidents(req, res, next) {
  try {
    const query = { createdBy: req.user._id };

    if (req.query.status && allowedStatus.includes(req.query.status)) {
      query.status = req.query.status;
    }

    if (req.query.severity && allowedSeverity.includes(req.query.severity)) {
      query.severity = req.query.severity;
    }

    if (req.query.search) {
      const safeSearch = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.title = { $regex: safeSearch, $options: 'i' };
    }

    const incidents = await Incident.find(query)
      .populate('service', 'name status')
      .sort({ createdAt: -1 })
      .limit(200);

    res.json({ incidents });
  } catch (error) {
    next(error);
  }
}

export async function createIncident(req, res, next) {
  try {
    const { title, description, service, severity, assignee } = req.body;

    if (!title?.trim() || !service) {
      return res.status(400).json({
        message: 'Title and service are required'
      });
    }

    const owned = await Service.exists({
      _id: service,
      createdBy: req.user._id
    });

    if (!owned) {
      return res.status(400).json({
        message: 'Select a valid service'
      });
    }

    const incident = await Incident.create({
      title,
      description,
      service,
      severity,
      assignee,
      createdBy: req.user._id,
      events: [{
        type: 'created',
        message: 'Incident created',
        actor: req.user.name
      }]
    });

    await logActivity({
      user: req.user,
      action: 'created',
      entityType: 'incident',
      entityId: incident._id,
      entityName: incident.title,
      details: `Severity: ${incident.severity}`
    });

    if (incident.severity === 'critical') {
      await createNotification({
        userId: req.user._id,
        title: 'Critical incident created',
        message: incident.title,
        type: 'critical',
        relatedId: incident._id,
        relatedType: 'incident'
      });
    }

    res.status(201).json({
      incident: await incident.populate('service', 'name status')
    });
  } catch (error) {
    next(error);
  }
}

export async function updateIncident(req, res, next) {
  try {
    const {
      title,
      description,
      severity,
      status,
      assignee
    } = req.body;

    const incident = await Incident.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    const previousStatus = incident.status;
    const updates = {};

    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (assignee !== undefined) updates.assignee = assignee;

    if (severity !== undefined) {
      if (!allowedSeverity.includes(severity)) {
        return res.status(400).json({ message: 'Invalid severity' });
      }
      updates.severity = severity;
    }

    if (status !== undefined) {
      if (!allowedStatus.includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }

      updates.status = status;
      updates.resolvedAt = status === 'resolved' ? new Date() : null;
    }

    Object.assign(incident, updates);

    incident.events.push({
      type: 'updated',
      message: `Incident updated${status ? ` — status: ${status}` : ''}`,
      actor: req.user.name
    });

    await incident.save();

    await logActivity({
      user: req.user,
      action: 'updated',
      entityType: 'incident',
      entityId: incident._id,
      entityName: incident.title,
      details: `Incident status: ${incident.status}`
    });

    if (status === 'resolved' && previousStatus !== 'resolved') {
      await createNotification({
        userId: req.user._id,
        title: 'Incident resolved',
        message: `${incident.title} has been marked as resolved.`,
        type: 'resolved',
        relatedId: incident._id,
        relatedType: 'incident'
      });
    }

    res.json({
      incident: await incident.populate('service', 'name status')
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteIncident(req, res, next) {
  try {
    const incident = await Incident.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    await logActivity({
      user: req.user,
      action: 'deleted',
      entityType: 'incident',
      entityId: incident._id,
      entityName: incident.title,
      details: 'Incident deleted'
    });

    res.json({ message: 'Incident deleted' });
  } catch (error) {
    next(error);
  }
}

export async function addEvent(req, res, next) {
  try {
    if (!req.body.message?.trim()) {
      return res.status(400).json({
        message: 'Event message is required'
      });
    }

    const incident = await Incident.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    incident.events.push({
      type: 'note',
      message: req.body.message.trim(),
      actor: req.user.name
    });

    await incident.save();

    res.json({
      incident: await incident.populate('service', 'name status')
    });
  } catch (error) {
    next(error);
  }
}
