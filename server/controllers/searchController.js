
import Service from '../models/Service.js';
import Incident from '../models/Incident.js';

export async function globalSearch(req, res, next) {
  try {
    const term = String(req.query.q || '').trim();

    if (!term) {
      return res.json({ services: [], incidents: [], reports: [] });
    }

    const safeTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(safeTerm, 'i');
    const owner = req.user._id;

    const [services, incidents] = await Promise.all([
      Service.find({
        createdBy: owner,
        $or: [
          { name: regex },
          { owner: regex },
          { environment: regex },
          { endpoint: regex }
        ]
      }).limit(10),

      Incident.find({
        createdBy: owner,
        $or: [
          { title: regex },
          { description: regex },
          { severity: regex },
          { status: regex }
        ]
      }).populate('service', 'name').sort({ createdAt: -1 }).limit(10)
    ]);

    const reports = /analytics|report|reliability|performance/i.test(term)
      ? [{ title: 'Analytics and Reliability Reports', path: '/analytics' }]
      : [];

    res.json({ services, incidents, reports });
  } catch (error) {
    next(error);
  }
}
