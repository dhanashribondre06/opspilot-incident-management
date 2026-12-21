
import Service from '../models/Service.js';
import Incident from '../models/Incident.js';

export async function stats(req, res, next) {
  try {
    const owner = req.user._id;
    const now = new Date();
    const sixMonthsAgo = new Date(now);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [
      totalServices,
      health,
      openIncidents,
      severity,
      latest,
      services,
      totalIncidents,
      statusDistribution,
      resolvedIncidents,
      mttrResult,
      incidentTrends,
      serviceIncidentCounts,
      criticalIncidents
    ] = await Promise.all([
      Service.countDocuments({ createdBy: owner }),

      Service.aggregate([
        { $match: { createdBy: owner } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),

      Incident.countDocuments({
        createdBy: owner,
        status: { $ne: 'resolved' }
      }),

      Incident.aggregate([
        {
          $match: {
            createdBy: owner,
            status: { $ne: 'resolved' }
          }
        },
        { $group: { _id: '$severity', count: { $sum: 1 } } }
      ]),

      Incident.find({ createdBy: owner })
        .populate('service', 'name')
        .sort({ createdAt: -1 })
        .limit(6),

      Service.find({ createdBy: owner }).sort({ name: 1 }),

      Incident.countDocuments({ createdBy: owner }),

      Incident.aggregate([
        { $match: { createdBy: owner } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),

      Incident.countDocuments({
        createdBy: owner,
        status: 'resolved'
      }),

      Incident.aggregate([
        {
          $match: {
            createdBy: owner,
            status: 'resolved',
            resolvedAt: { $ne: null },
            createdAt: { $ne: null }
          }
        },
        {
          $project: {
            duration: {
              $subtract: ['$resolvedAt', '$createdAt']
            }
          }
        },
        {
          $match: {
            duration: { $gte: 0 }
          }
        },
        {
          $group: {
            _id: null,
            averageDuration: { $avg: '$duration' },
            resolvedCount: { $sum: 1 }
          }
        }
      ]),

      Incident.aggregate([
        {
          $match: {
            createdBy: owner,
            createdAt: { $gte: sixMonthsAgo }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            total: { $sum: 1 },
            critical: {
              $sum: {
                $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0]
              }
            },
            resolved: {
              $sum: {
                $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0]
              }
            }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),

      Incident.aggregate([
        { $match: { createdBy: owner } },
        {
          $group: {
            _id: '$service',
            total: { $sum: 1 },
            open: {
              $sum: {
                $cond: [{ $ne: ['$status', 'resolved'] }, 1, 0]
              }
            },
            resolved: {
              $sum: {
                $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0]
              }
            }
          }
        }
      ]),

      Incident.find({
        createdBy: owner,
        severity: 'critical',
        status: { $ne: 'resolved' }
      })
        .populate('service', 'name status')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    const healthMap = {
      healthy: 0,
      degraded: 0,
      down: 0
    };

    health.forEach(item => {
      healthMap[item._id] = item.count;
    });

    const severityMap = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    };

    severity.forEach(item => {
      severityMap[item._id] = item.count;
    });

    const statusMap = {
      open: 0,
      investigating: 0,
      monitoring: 0,
      resolved: 0
    };

    statusDistribution.forEach(item => {
      statusMap[item._id] = item.count;
    });

    const incidentCountMap = new Map(
      serviceIncidentCounts.map(item => [
        String(item._id),
        item
      ])
    );

    const servicePerformance = services.map(service => {
      const counts = incidentCountMap.get(String(service._id));

      return {
        _id: service._id,
        name: service.name,
        environment: service.environment,
        owner: service.owner,
        status: service.status,
        uptime: service.uptime,
        latencyMs: service.latencyMs,
        lastCheckedAt: service.lastCheckedAt,
        incidentCount: counts?.total || 0,
        openIncidents: counts?.open || 0,
        resolvedIncidents: counts?.resolved || 0
      };
    });

    const trendMap = new Map(
      incidentTrends.map(item => [
        `${item._id.year}-${item._id.month}`,
        item
      ])
    );

    const trends = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const item = trendMap.get(`${year}-${month}`);

      trends.push({
        month: date.toLocaleString('en', { month: 'short' }),
        year,
        total: item?.total || 0,
        critical: item?.critical || 0,
        resolved: item?.resolved || 0
      });
    }

    const averageDurationMs =
      mttrResult[0]?.averageDuration || 0;

    res.json({
      stats: {
        totalServices,
        health: healthMap,
        openIncidents,
        severity: severityMap,
        resolvedIncidents,
        totalIncidents,
        statusDistribution: statusMap
      },

      analytics: {
        totalIncidents,
        openIncidents,
        resolvedIncidents,
        statusDistribution: statusMap,
        severityDistribution: severityMap,

        mttr: {
          milliseconds: Math.round(averageDurationMs),
          minutes: Math.round(averageDurationMs / 60000),
          hours: Number(
            (averageDurationMs / 3600000).toFixed(2)
          ),
          calculatedFrom: mttrResult[0]?.resolvedCount || 0
        },

        incidentTrends: trends,
        serviceIncidentCounts: servicePerformance,
        criticalIncidents
      },

      servicePerformance,
      latest,
      services
    });
  } catch (error) {
    next(error);
  }
}
