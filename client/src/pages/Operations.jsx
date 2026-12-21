
import { useEffect, useState } from 'react';
import {
  Bell,
  CheckCheck,
  ClipboardList,
  Activity,
  Database,
  Server,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock3
} from 'lucide-react';
import api from '../services/api';

export default function Operations() {
  const [tab, setTab] = useState('notifications');
  const [notifications, setNotifications] = useState([]);
  const [logs, setLogs] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [notificationResponse, auditResponse, healthResponse] =
        await Promise.all([
          api.get('/notifications'),
          api.get('/audit'),
          api.get('/system/health')
        ]);

      setNotifications(notificationResponse.data.notifications || []);
      setLogs(auditResponse.data.logs || []);
      setHealth(healthResponse.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load operations data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const unread = notifications.filter(item => !item.read).length;

  const markRead = async id => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(items =>
        items.map(item => item._id === id ? { ...item, read: true } : item)
      );
    } catch {
      setError('Unable to update notification');
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(items =>
        items.map(item => ({ ...item, read: true }))
      );
    } catch {
      setError('Unable to update notifications');
    }
  };

  if (loading) return <div className="loading">Loading operations center…</div>;

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">WORKSPACE · OPERATIONS</div>
          <h1>Operations Center</h1>
          <p>Notifications, activity history and system health.</p>
        </div>
        <button className="secondary-button" onClick={loadData}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && <div className="banner-error">{error}</div>}

      <div className="operations-tabs">
        <button
          className={tab === 'notifications' ? 'active' : ''}
          onClick={() => setTab('notifications')}
        >
          <Bell size={16} /> Notifications
          {unread > 0 && <span className="notification-count">{unread}</span>}
        </button>

        <button
          className={tab === 'audit' ? 'active' : ''}
          onClick={() => setTab('audit')}
        >
          <ClipboardList size={16} /> Audit Log
        </button>

        <button
          className={tab === 'health' ? 'active' : ''}
          onClick={() => setTab('health')}
        >
          <Activity size={16} /> System Health
        </button>
      </div>

      {tab === 'notifications' && (
        <section className="panel operations-panel">
          <div className="panel-heading">
            <div>
              <h2>Notification Center</h2>
              <p>{unread} unread notifications</p>
            </div>
            <button
              className="secondary-button"
              onClick={markAllRead}
              disabled={!unread}
            >
              <CheckCheck size={15} /> Mark all read
            </button>
          </div>

          {notifications.length ? (
            <div className="operations-list">
              {notifications.map(item => (
                <div className={`operation-item ${item.read ? 'is-read' : ''}`} key={item._id}>
                  <div className={`operation-icon ${item.type}`}>
                    {item.type === 'resolved'
                      ? <CheckCircle2 size={18} />
                      : <AlertTriangle size={18} />}
                  </div>
                  <div className="operation-content">
                    <b>{item.title}</b>
                    <p>{item.message}</p>
                    <small>{new Date(item.createdAt).toLocaleString()}</small>
                  </div>
                  {!item.read && (
                    <button
                      className="text-action"
                      onClick={() => markRead(item._id)}
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">No notifications yet.</div>
          )}
        </section>
      )}

      {tab === 'audit' && (
        <section className="panel operations-panel">
          <div className="panel-heading">
            <div>
              <h2>Audit Log</h2>
              <p>Recorded service and incident changes.</p>
            </div>
            <span className="report-tag">{logs.length} records</span>
          </div>

          {logs.length ? (
            <div className="operations-list">
              {logs.map(log => (
                <div className="operation-item" key={log._id}>
                  <div className="operation-icon audit">
                    <ClipboardList size={18} />
                  </div>
                  <div className="operation-content">
                    <b>{log.actorName} {log.action} {log.entityType}</b>
                    <p>{log.entityName} — {log.details}</p>
                    <small>{new Date(log.createdAt).toLocaleString()}</small>
                  </div>
                  <span className={`audit-action ${log.action}`}>{log.action}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">No audit records available yet.</div>
          )}
        </section>
      )}

      {tab === 'health' && health && (
        <>
          <div className="system-health-grid">
            <HealthCard
              icon={Activity}
              label="Backend API"
              value={health.api?.status || 'Unknown'}
              good={health.api?.status === 'operational'}
            />
            <HealthCard
              icon={Database}
              label="Database"
              value={health.database?.status || 'Unknown'}
              good={health.database?.status === 'connected'}
            />
            <HealthCard
              icon={Server}
              label="Monitoring"
              value={health.monitoring?.status || 'Unknown'}
              good={health.monitoring?.status === 'simulated'}
            />
          </div>

          <section className="panel operations-panel">
            <div className="panel-heading">
              <div>
                <h2>Service health overview</h2>
                <p>Latest status from OpsPilot service records.</p>
              </div>
            </div>

            <div className="report-summary-grid">
              <div><small>Total services</small><b>{health.services?.total ?? 0}</b></div>
              <div><small>Healthy</small><b>{health.services?.health?.healthy ?? 0}</b></div>
              <div><small>Degraded</small><b>{health.services?.health?.degraded ?? 0}</b></div>
              <div><small>Down</small><b>{health.services?.health?.down ?? 0}</b></div>
              <div><small>Open incidents</small><b>{health.services?.openIncidents ?? 0}</b></div>
            </div>

            <div className="health-last-check">
              <Clock3 size={15} />
              Last service check: {health.lastServiceCheck
                ? new Date(health.lastServiceCheck).toLocaleString()
                : 'Not available'}
            </div>

            <p className="report-disclaimer">
              Monitoring is simulated within OpsPilot. Backend and database status
              reflect this application's current server and database connection.
              No external cloud infrastructure is monitored.
            </p>
          </section>
        </>
      )}
    </>
  );
}

function HealthCard({ icon: Icon, label, value, good }) {
  return (
    <div className="stat-card">
      <div className="stat-icon blue"><Icon size={19} /></div>
      <div className="stat-label">{label}</div>
      <div className="health-card-value">
        <span className={`health-dot ${good ? 'good' : 'warning'}`} />
        {value}
      </div>
    </div>
  );
}
