
import { useEffect, useMemo, useState } from 'react';
import {
  Plus, Search, Server, RefreshCw, Trash2, Edit3,
  Library, X, ArrowLeft, CheckCircle2
} from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import { Status } from '../components/Status';

const blank = {
  name: '',
  environment: 'Production',
  owner: '',
  endpoint: ''
};

const catalog = {
  'Application & API': [
    'Payment API', 'Authentication API', 'Authorization API',
    'User Management API', 'Notification API', 'Email Service',
    'SMS Gateway', 'File Upload API', 'Search API', 'Reporting API',
    'Analytics API', 'Customer Management API', 'Order Management API',
    'Inventory API', 'Billing API', 'Subscription API',
    'Webhook Service', 'Third-Party Integration API'
  ],
  'Database & Data': [
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis Cache',
    'Elasticsearch', 'Data Warehouse', 'Database Replication',
    'Database Backup', 'Data Pipeline', 'Message Queue'
  ],
  'Infrastructure & Compute': [
    'Application Server', 'Web Server', 'Linux Server',
    'Windows Server', 'Virtual Machine', 'Container Service',
    'Kubernetes Cluster', 'Docker Runtime', 'Load Balancer',
    'Reverse Proxy', 'CDN Service'
  ],
  'Cloud Services': [
    'AWS Compute', 'Azure Cloud', 'Google Cloud', 'Cloud Storage',
    'Cloud Networking', 'Serverless Functions', 'Cloud Database',
    'Cloud Backup', 'Disaster Recovery'
  ],
  'Network Services': [
    'DNS Service', 'DHCP Service', 'VPN Gateway', 'Firewall',
    'Internet Gateway', 'LAN/WAN', 'Wi-Fi Network',
    'API Gateway', 'Network Monitoring'
  ],
  'Security & Identity': [
    'Identity Provider', 'Single Sign-On (SSO)',
    'Multi-Factor Authentication', 'Secrets Management',
    'Certificate Management', 'Security Monitoring',
    'Vulnerability Scanner', 'Access Control Service'
  ],
  'DevOps & Observability': [
    'CI/CD Pipeline', 'Git Repository', 'Build Server',
    'Deployment Service', 'Monitoring Service', 'Logging Service',
    'Metrics Collector', 'Alert Manager', 'Tracing Service',
    'Incident Notification Service'
  ],
  'Communication & Business': [
    'Video Conferencing', 'Chat Service', 'Collaboration Platform',
    'Document Management', 'Customer Support System',
    'CRM Service', 'ERP Service'
  ]
};

const serviceTemplates = Object.entries(catalog).flatMap(
  ([category, names]) =>
    names.map((name) => ({
      name,
      category,
      environment: 'Production',
      owner: 'Platform Team',
      endpoint: ''
    }))
);

export default function Services() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [search, setSearch] = useState('');
  const [templateSearch, setTemplateSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const categories = ['All', ...Object.keys(catalog)];

  const load = async () => {
    try {
      const r = await api.get('/services');
      setItems(r.data.services);
    } catch (e) {
      setError(e.response?.data?.message || 'Unable to load services');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredTemplates = useMemo(
    () => serviceTemplates.filter((t) =>
      (category === 'All' || t.category === category) &&
      `${t.name} ${t.category}`.toLowerCase().includes(templateSearch.toLowerCase())
    ),
    [category, templateSearch]
  );

  const openNew = () => {
    setForm({ ...blank });
    setEditing(null);
    setError('');
    setShow(true);
  };

  const useTemplate = (template) => {
    setForm({
      name: template.name,
      environment: template.environment,
      owner: template.owner,
      endpoint: template.endpoint
    });
    setEditing(null);
    setShowLibrary(false);
    setError('');
    setShow(true);
  };

  const edit = (x) => {
    setEditing(x._id);
    setForm({
      name: x.name,
      environment: x.environment,
      owner: x.owner,
      endpoint: x.endpoint || ''
    });
    setError('');
    setShow(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      if (editing) {
        await api.put(`/services/${editing}`, form);
      } else {
        await api.post('/services', form);
      }

      setShow(false);
      setForm({ ...blank });
      setEditing(null);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not save service');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this service? Services with active incidents cannot be deleted.')) return;

    try {
      await api.delete(`/services/${id}`);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Delete failed');
    }
  };

  const simulate = async () => {
    setBusy(true);
    setError('');

    try {
      await api.post('/services/simulate');
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Simulation failed');
    } finally {
      setBusy(false);
    }
  };

  const filtered = items.filter((x) =>
    `${x.name} ${x.owner} ${x.environment}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">INFRASTRUCTURE · INVENTORY</div>
          <h1>Services</h1>
          <p>Register and monitor the services your team depends on.</p>
        </div>

        <div className="heading-actions">
          <button className="secondary-button" onClick={() => setShowLibrary(true)}>
            <Library size={16} /> Service Templates
          </button>
          <button className="secondary-button" onClick={simulate} disabled={busy}>
            <RefreshCw size={16} /> Simulate checks
          </button>
          <button className="primary-button" onClick={openNew}>
            <Plus size={17} /> Add Service
          </button>
        </div>
      </div>

      {error && <div className="banner-error">{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services or owners…"
          />
        </div>
        <span className="result-count">{filtered.length} services</span>
      </div>

      <div className="service-grid">
        {filtered.map((x) => (
          <article className="service-card" key={x._id}>
            <div className="service-card-top">
              <div className="service-icon large"><Server size={19} /></div>
              <Status value={x.status} />
              <div className="service-actions">
                <button className="icon-button" onClick={() => edit(x)} title="Edit">
                  <Edit3 size={16} />
                </button>
                <button className="icon-button danger-hover" onClick={() => remove(x._id)} title="Delete">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <h3>{x.name}</h3>
            <p className="service-owner">Owned by {x.owner}</p>
            <div className="service-meta">
              <span>{x.environment}</span>
              <span>{x.latencyMs ? `${x.latencyMs} ms` : 'No response'}</span>
            </div>
            <div className="service-card-bottom">
              <span>
                <i className={`dot ${x.status === 'healthy' ? 'green' : x.status === 'degraded' ? 'amber' : 'red'}`} />
                {x.status}
              </span>
              <small>Uptime {x.uptime}%</small>
            </div>
          </article>
        ))}

        <button className="add-service-card" onClick={openNew}>
          <span><Plus size={21} /></span>
          <b>Register a service</b>
          <small>Add another application or dependency</small>
        </button>
      </div>

      {!filtered.length && (
        <div className="empty-state panel">No services match your search.</div>
      )}

      {showLibrary && (
        <Modal title="Service Template Library" onClose={() => setShowLibrary(false)}>
          <div style={{ display: 'grid', gap: 14, maxHeight: '65vh', overflowY: 'auto' }}>
            <p className="muted">
              Browse predefined service templates. Select a template to open an editable registration form.
            </p>

            <div className="search-box">
              <Search size={17} />
              <input
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                placeholder="Search service templates..."
              />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {categories.map((c) => (
                <button
                  key={c}
                  className={category === c ? 'primary-button' : 'secondary-button'}
                  onClick={() => setCategory(c)}
                  type="button"
                >
                  {c}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 12 }}>
              {filteredTemplates.map((t) => (
                <div key={t.name} className="service-card" style={{ padding: 14 }}>
                  <div className="service-icon"><Server size={18} /></div>
                  <small className="muted">{t.category}</small>
                  <h3>{t.name}</h3>
                  <p className="service-owner">Environment: Production</p>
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
              <div className="empty-state">No matching service templates.</div>
            )}

            <small className="muted">
              {filteredTemplates.length} templates shown · {serviceTemplates.length} total
            </small>
          </div>
        </Modal>
      )}

      {show && (
        <Modal
          title={editing ? 'Edit service' : 'Register service'}
          onClose={() => setShow(false)}
        >
          <form className="form-stack" onSubmit={save}>
            <label>
              Service name
              <input
                required
                maxLength="100"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Identity API"
              />
            </label>

            <div className="form-row">
              <label>
                Environment
                <select
                  value={form.environment}
                  onChange={(e) => setForm({ ...form, environment: e.target.value })}
                >
                  <option>Production</option>
                  <option>Staging</option>
                  <option>Development</option>
                </select>
              </label>

              <label>
                Owner / team
                <input
                  required
                  value={form.owner}
                  onChange={(e) => setForm({ ...form, owner: e.target.value })}
                  placeholder="Platform Team"
                />
              </label>
            </div>

            <label>
              Health endpoint (optional)
              <input
                type="url"
                value={form.endpoint}
                onChange={(e) => setForm({ ...form, endpoint: e.target.value })}
                placeholder="https://service.example.com/health"
              />
            </label>

            {error && <div className="form-error">{error}</div>}

            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={() => setShow(false)}>
                Cancel
              </button>
              <button className="primary-button" disabled={busy}>
                {busy ? 'Saving…' : 'Save service'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
