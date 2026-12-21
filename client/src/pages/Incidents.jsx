
import { useEffect, useMemo, useState } from 'react';
import {
  Plus, Search, AlertTriangle, Trash2, Edit3,
  Library, Clock3
} from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import { Status, Severity } from '../components/Status';

const blank = {
  title: '',
  description: '',
  service: '',
  severity: 'medium',
  assignee: ''
};

const incidentCatalog = {
  'Availability & Outage': [
    ['Service Unavailable', 'high'],
    ['Complete System Outage', 'critical'],
    ['Application Down', 'critical'],
    ['API Unavailable', 'high'],
    ['Server Down', 'critical'],
    ['Database Unavailable', 'critical'],
    ['Cloud Service Outage', 'critical'],
    ['DNS Resolution Failure', 'high']
  ],
  'Performance': [
    ['High Latency', 'medium'],
    ['Slow API Response', 'medium'],
    ['CPU Usage Critical', 'high'],
    ['Memory Usage Critical', 'high'],
    ['Disk Space Critical', 'high'],
    ['Database Query Slow', 'medium'],
    ['Connection Pool Exhausted', 'high'],
    ['Application Performance Degradation', 'medium']
  ],
  'Database & Data': [
    ['Database Connection Failure', 'critical'],
    ['Database Replication Failure', 'high'],
    ['Database Deadlock', 'high'],
    ['Database Backup Failure', 'medium'],
    ['Data Synchronization Failure', 'high'],
    ['Data Corruption', 'critical'],
    ['Query Execution Failure', 'medium'],
    ['Cache Failure', 'medium']
  ],
  'Network & Connectivity': [
    ['Network Connectivity Failure', 'high'],
    ['DNS Failure', 'high'],
    ['SSL/TLS Certificate Expired', 'high'],
    ['VPN Connection Failure', 'medium'],
    ['Packet Loss', 'medium'],
    ['Firewall Blocking Traffic', 'high'],
    ['Load Balancer Failure', 'critical'],
    ['Network Congestion', 'medium']
  ],
  'Authentication & Security': [
    ['Authentication Failure', 'high'],
    ['Authorization Failure', 'high'],
    ['Login Failure', 'medium'],
    ['MFA Verification Failure', 'high'],
    ['Unauthorized Access Attempt', 'critical'],
    ['Suspicious Activity Detected', 'high'],
    ['Credential Exposure', 'critical'],
    ['Security Policy Violation', 'high'],
    ['Certificate Expiration', 'medium']
  ],
  'Payment & Business Transactions': [
    ['Payment Processing Failure', 'critical'],
    ['Payment Gateway Timeout', 'high'],
    ['Duplicate Transaction', 'high'],
    ['Transaction Status Mismatch', 'high'],
    ['Refund Processing Failure', 'medium'],
    ['Billing Calculation Error', 'high'],
    ['Order Processing Failure', 'high'],
    ['Webhook Delivery Failure', 'medium']
  ],
  'Deployment & DevOps': [
    ['Deployment Failure', 'high'],
    ['Build Pipeline Failure', 'medium'],
    ['CI/CD Pipeline Blocked', 'medium'],
    ['Rollback Required', 'high'],
    ['Configuration Error', 'high'],
    ['Container Crash', 'high'],
    ['Kubernetes Pod Failure', 'high'],
    ['Dependency Version Conflict', 'medium']
  ],
  'Messaging & Integration': [
    ['Email Delivery Failure', 'medium'],
    ['SMS Delivery Failure', 'medium'],
    ['Notification Service Failure', 'high'],
    ['Message Queue Backlog', 'high'],
    ['Third-Party API Failure', 'high'],
    ['Webhook Integration Failure', 'medium'],
    ['Event Processing Failure', 'high']
  ],
  'Storage & Backup': [
    ['Storage Service Unavailable', 'critical'],
    ['File Upload Failure', 'medium'],
    ['File Download Failure', 'medium'],
    ['Backup Job Failed', 'medium'],
    ['Storage Capacity Exhausted', 'critical'],
    ['Object Storage Access Failure', 'high'],
    ['Data Recovery Failure', 'critical']
  ],
  'Major & Operational': [
    ['Major Production Incident', 'critical'],
    ['Multi-Service Outage', 'critical'],
    ['Critical Dependency Failure', 'critical'],
    ['Disaster Recovery Activation', 'critical'],
    ['Monitoring System Failure', 'high'],
    ['Alert Delivery Failure', 'medium'],
    ['Unexpected Configuration Change', 'high'],
    ['Human Error / Accidental Change', 'medium']
  ]
};

const incidentTemplates = Object.entries(incidentCatalog).flatMap(
  ([category, incidents]) =>
    incidents.map(([title, severity]) => ({
      title,
      severity,
      category,
      description: `${title}. Investigate the affected components, assess service impact, identify the root cause, and take corrective action to restore normal operations.`
    }))
);

export default function Incidents() {
  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [detail, setDetail] = useState(null);
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [severity, setSeverity] = useState('all');
  const [templateSearch, setTemplateSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [templateSeverity, setTemplateSeverity] = useState('all');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const categories = ['All', ...Object.keys(incidentCatalog)];

  const load = async () => {
    try {
      const [a, b] = await Promise.all([
        api.get('/incidents'),
        api.get('/services')
      ]);

      setItems(a.data.incidents);
      setServices(b.data.services);
    } catch (e) {
      setError(e.response?.data?.message || 'Unable to load incidents');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredTemplates = useMemo(
    () => incidentTemplates.filter((t) =>
      (category === 'All' || t.category === category) &&
      (templateSeverity === 'all' || t.severity === templateSeverity) &&
      `${t.title} ${t.category} ${t.description}`
        .toLowerCase()
        .includes(templateSearch.toLowerCase())
    ),
    [category, templateSeverity, templateSearch]
  );

  const openNew = () => {
    setForm({
      ...blank,
      service: services[0]?._id || ''
    });
    setEditing(null);
    setError('');
    setShow(true);
  };

  const useTemplate = (template) => {
    setForm({
      title: template.title,
      description: template.description,
      service: services[0]?._id || '',
      severity: template.severity,
      assignee: ''
    });
    setEditing(null);
    setShowLibrary(false);
    setError('');
    setShow(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      if (editing) {
        await api.put(`/incidents/${editing}`, form);
      } else {
        await api.post('/incidents', form);
      }

      setShow(false);
      setEditing(null);
      setForm({ ...blank });
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not save incident');
    } finally {
      setBusy(false);
    }
  };

  const edit = (x) => {
    setEditing(x._id);
    setForm({
      title: x.title,
      description: x.description || '',
      service: x.service?._id || '',
      severity: x.severity,
      assignee: x.assignee || ''
    });
    setError('');
    setShow(true);
  };

  const changeStatus = async (x, next) => {
    try {
      const r = await api.put(`/incidents/${x._id}`, {
        status: next
      });

      await load();

      if (detail?._id === x._id) {
        setDetail(r.data.incident);
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Status update failed');
    }
  };

  const addNote = async (e) => {
    e.preventDefault();
    if (!note.trim() || !detail) return;

    try {
      const r = await api.post(
        `/incidents/${detail._id}/events`,
        { message: note }
      );

      setDetail(r.data.incident);
      setNote('');
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not add note');
    }
  };

  const remove = async (x) => {
    if (!confirm('Delete this incident permanently?')) return;

    try {
      await api.delete(`/incidents/${x._id}`);
      setDetail(null);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Delete failed');
    }
  };

  const filtered = items.filter(
    (x) =>
      (status === 'all' || x.status === status) &&
      (severity === 'all' || x.severity === severity) &&
      `${x.title} ${x.service?.name || ''} ${x.assignee}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">RESPONSE · EVENT MANAGEMENT</div>
          <h1>Incidents</h1>
          <p>Investigate, coordinate and resolve service disruptions.</p>
        </div>

        <div className="heading-actions">
          <button
            className="secondary-button"
            onClick={() => setShowLibrary(true)}
          >
            <Library size={16} /> Incident Templates
          </button>

          <button className="primary-button" onClick={openNew}>
            <Plus size={17} /> Create Incident
          </button>
        </div>
      </div>

      {error && <div className="banner-error">{error}</div>}

      <div className="toolbar incident-toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search incidents…"
          />
        </div>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="monitoring">Monitoring</option>
          <option value="resolved">Resolved</option>
        </select>

        <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
          <option value="all">All severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <span className="result-count">{filtered.length} results</span>
      </div>

      <div className="panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>INCIDENT</th>
                <th>SERVICE</th>
                <th>SEVERITY</th>
                <th>ASSIGNEE</th>
                <th>STATUS</th>
                <th>UPDATED</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((x) => (
                <tr key={x._id}>
                  <td>
                    <button
                      className="incident-title-button"
                      onClick={() => setDetail(x)}
                    >
                      <span className={`table-alert ${x.severity}`}>
                        <AlertTriangle size={15} />
                      </span>
                      <span>
                        <b>{x.title}</b>
                        <small>INC-{x._id.slice(-6).toUpperCase()}</small>
                      </span>
                    </button>
                  </td>

                  <td>{x.service?.name || '—'}</td>
                  <td><Severity value={x.severity} /></td>
                  <td>{x.assignee || 'Unassigned'}</td>

                  <td>
                    <select
                      className={`status-select status-${x.status}`}
                      value={x.status}
                      onChange={(e) => changeStatus(x, e.target.value)}
                    >
                      <option value="open">Open</option>
                      <option value="investigating">Investigating</option>
                      <option value="monitoring">Monitoring</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </td>

                  <td className="date-cell">
                    {new Date(x.updatedAt).toLocaleDateString()}
                  </td>

                  <td>
                    <button
                      className="icon-button"
                      onClick={() => edit(x)}
                      title="Edit incident"
                    >
                      <Edit3 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!filtered.length && (
            <div className="empty-state">No incidents match these filters.</div>
          )}
        </div>
      </div>

      {showLibrary && (
        <Modal
          title="Incident Template Library"
          onClose={() => setShowLibrary(false)}
        >
          <div style={{ display: 'grid', gap: 14, maxHeight: '65vh', overflowY: 'auto' }}>
            <p className="muted">
              Browse incident scenarios by category and severity. Choose a template to open an editable incident form.
            </p>

            <div className="search-box">
              <Search size={17} />
              <input
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                placeholder="Search incident templates..."
              />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {categories.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={category === c ? 'primary-button' : 'secondary-button'}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['all', 'critical', 'high', 'medium', 'low'].map((s) => (
                <button
                  type="button"
                  key={s}
                  className={templateSeverity === s ? 'primary-button' : 'secondary-button'}
                  onClick={() => setTemplateSeverity(s)}
                >
                  {s === 'all' ? 'All severities' : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 12 }}>
              {filteredTemplates.map((t) => (
                <div key={t.title} className="service-card" style={{ padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <AlertTriangle size={19} />
                    <Severity value={t.severity} />
                  </div>

                  <small className="muted">{t.category}</small>
                  <h3>{t.title}</h3>
                  <p className="service-owner">{t.description}</p>

                  <button
                    type="button"
                    className="primary-button"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => useTemplate(t)}
                  >
                    <Plus size={15} /> Use Template
                  </button>
                </div>
              ))}
            </div>

            {!filteredTemplates.length && (
              <div className="empty-state">No matching incident templates.</div>
            )}

            <small className="muted">
              {filteredTemplates.length} templates shown · {incidentTemplates.length} total
            </small>
          </div>
        </Modal>
      )}

      {show && (
        <Modal
          title={editing ? 'Edit incident' : 'Create incident'}
          onClose={() => setShow(false)}
        >
          <form className="form-stack" onSubmit={save}>
            <label>
              Incident title
              <input
                required
                maxLength="140"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Describe the issue briefly"
              />
            </label>

            <label>
              Affected service
              <select
                required
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
              >
                <option value="">Choose a service</option>
                {services.map((s) => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
            </label>

            <div className="form-row">
              <label>
                Severity
                <select
                  value={form.severity}
                  onChange={(e) => setForm({ ...form, severity: e.target.value })}
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </label>

              <label>
                Assignee
                <input
                  value={form.assignee}
                  onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                  placeholder="Unassigned"
                />
              </label>
            </div>

            <label>
              Description
              <textarea
                rows="3"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Impact, symptoms and context…"
              />
            </label>

            {error && <div className="form-error">{error}</div>}

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShow(false)}
              >
                Cancel
              </button>

              <button
                className="primary-button"
                disabled={busy || !services.length}
              >
                {busy ? 'Saving…' : 'Save incident'}
              </button>
            </div>

            {!services.length && (
              <small className="muted">
                Register a service before creating an incident.
              </small>
            )}
          </form>
        </Modal>
      )}

      {detail && (
        <Modal title="Incident details" onClose={() => setDetail(null)}>
          <div className="detail-title">
            <Severity value={detail.severity} />
            <Status value={detail.status} />
            <h3>{detail.title}</h3>
            <p>{detail.description || 'No description provided.'}</p>
          </div>

          <div className="detail-facts">
            <div>
              <small>SERVICE</small>
              <b>{detail.service?.name || 'Service'}</b>
            </div>
            <div>
              <small>ASSIGNEE</small>
              <b>{detail.assignee || 'Unassigned'}</b>
            </div>
            <div>
              <small>CREATED</small>
              <b>{new Date(detail.createdAt).toLocaleString()}</b>
            </div>
            <div>
              <small>SOURCE</small>
              <b>{detail.source === 'simulator' ? 'Simulator' : 'Manual'}</b>
            </div>
          </div>

          <h4 className="timeline-heading">Activity timeline</h4>

          <form className="note-form" onSubmit={addNote}>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add an investigation note…"
              maxLength={500}
            />
            <button className="secondary-button small" disabled={!note.trim()}>
              Add note
            </button>
          </form>

          <div className="timeline">
            {(detail.events || []).slice().reverse().map((ev, i) => (
              <div className="timeline-item" key={i}>
                <i />
                <div>
                  <b>{ev.message}</b>
                  <span>
                    {ev.actor} · {new Date(ev.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="modal-actions">
            <button
              className="secondary-button danger-button"
              onClick={() => remove(detail)}
            >
              <Trash2 size={15} /> Delete
            </button>

            <select
              value={detail.status}
              onChange={(e) => changeStatus(detail, e.target.value)}
            >
              <option value="open">Open</option>
              <option value="investigating">Investigating</option>
              <option value="monitoring">Monitoring</option>
              <option value="resolved">Resolved</option>
            </select>

            <button
              className="primary-button"
              onClick={() => {
                setDetail(null);
                edit(detail);
              }}
            >
              <Edit3 size={15} /> Edit
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
