
import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Server,
  Clock3,
  Cloud,
  Download,
  FileText,
  RefreshCw
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';
import { jsPDF } from 'jspdf';
import api from '../services/api';

const COLORS = ['#e35d6a', '#e59b42', '#e7bd59', '#55a889'];
const HEALTH_COLORS = ['#55a889', '#e7bd59', '#e35d6a'];

const PROVIDERS = {
  AWS: {
    name: 'Amazon Web Services',
    heading: 'AWS Cloud Operations Report',
    detailHeading: 'AWS Resource Performance',
    serviceColumns: [
      'Resource Name',
      'Environment',
      'Health Status',
      'Availability',
      'Response Time',
      'Open Incidents'
    ]
  },
  Azure: {
    name: 'Microsoft Azure',
    heading: 'Azure Cloud Operations Report',
    detailHeading: 'Azure Service Performance',
    serviceColumns: [
      'Service Name',
      'Environment',
      'Health State',
      'Uptime Record',
      'Latency',
      'Active Incidents'
    ]
  },
  GCP: {
    name: 'Google Cloud Platform',
    heading: 'GCP Cloud Operations Report',
    detailHeading: 'GCP Workload Performance',
    serviceColumns: [
      'Workload Name',
      'Environment',
      'Health Status',
      'Availability',
      'Latency',
      'Unresolved Incidents'
    ]
  }
};

export default function Analytics() {
  const [data, setData] = useState(null);
  const [provider, setProvider] = useState('AWS');
  const [reportType, setReportType] = useState('Reliability');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/dashboard/stats');
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const stats = data?.stats || {};
  const analytics = data?.analytics || {};
  const servicePerformance = data?.servicePerformance || [];

  const severity = Object.entries(stats.severity || {}).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  const health = Object.entries(stats.health || {}).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  const trends = analytics.incidentTrends || [];
  const criticalIncidents = analytics.criticalIncidents || [];

  const report = useMemo(() => {
    const providerInfo = PROVIDERS[provider];

    const summary = {
      totalServices: stats.totalServices || 0,
      totalIncidents: analytics.totalIncidents || 0,
      openIncidents: stats.openIncidents || 0,
      resolvedIncidents: stats.resolvedIncidents || 0,
      mttrMinutes: analytics.mttr?.minutes ?? null
    };

    let metrics = [];
    let detailTitle = '';
    let headers = [];
    let rows = [];

    if (reportType === 'Reliability') {
      metrics = [
        ['Total Services', summary.totalServices],
        ['Total Incidents', summary.totalIncidents],
        ['Open Incidents', summary.openIncidents],
        ['Resolved Incidents', summary.resolvedIncidents],
        [
          'Average MTTR',
          summary.mttrMinutes === null
            ? 'N/A'
            : `${summary.mttrMinutes} minutes`
        ]
      ];

      detailTitle = providerInfo.detailHeading;
      headers = providerInfo.serviceColumns;

      rows = servicePerformance.map(service => [
        service.name || 'Unnamed',
        service.environment || '—',
        service.status || 'Unknown',
        `${service.uptime ?? 'N/A'}%`,
        `${service.latencyMs ?? 'N/A'} ms`,
        service.openIncidents ?? 0
      ]);
    }

    if (reportType === 'Service Performance') {
      const total = servicePerformance.length;

      const averageLatency = total
        ? Math.round(
            servicePerformance.reduce(
              (sum, service) =>
                sum + (Number(service.latencyMs) || 0),
              0
            ) / total
          )
        : 0;

      const averageUptime = total
        ? (
            servicePerformance.reduce(
              (sum, service) =>
                sum + (Number(service.uptime) || 0),
              0
            ) / total
          ).toFixed(2)
        : 'N/A';

      metrics = [
        ['Total Services', total],
        ['Healthy Services', stats.health?.healthy || 0],
        ['Degraded Services', stats.health?.degraded || 0],
        ['Down Services', stats.health?.down || 0],
        ['Average Uptime', averageUptime === 'N/A' ? 'N/A' : `${averageUptime}%`],
        ['Average Latency', `${averageLatency} ms`]
      ];

      detailTitle = providerInfo.detailHeading;
      headers = providerInfo.serviceColumns;

      rows = servicePerformance.map(service => [
        service.name || 'Unnamed',
        service.environment || '—',
        service.status || 'Unknown',
        `${service.uptime ?? 'N/A'}%`,
        `${service.latencyMs ?? 'N/A'} ms`,
        service.openIncidents ?? 0
      ]);
    }

    if (reportType === 'Incident Summary') {
      const latestIncidents = data?.latest || [];

      metrics = [
        ['Total Incidents', summary.totalIncidents],
        ['Open Incidents', summary.openIncidents],
        ['Resolved Incidents', summary.resolvedIncidents],
        ['Critical Incidents', stats.severity?.critical || 0],
        ['High Severity Incidents', stats.severity?.high || 0],
        ['Medium Severity Incidents', stats.severity?.medium || 0],
        ['Low Severity Incidents', stats.severity?.low || 0]
      ];

      detailTitle = `${providerInfo.name} Incident Details`;

      headers = [
        'Incident Title',
        'Service',
        'Severity',
        'Status',
        'Created Date'
      ];

      rows = latestIncidents.map(incident => [
        incident.title || 'Untitled',
        incident.service?.name || 'Unknown Service',
        incident.severity || '—',
        incident.status || '—',
        incident.createdAt
          ? new Date(incident.createdAt).toLocaleDateString()
          : '—'
      ]);
    }

    return {
      application: 'OpsPilot',
      provider,
      providerName: providerInfo.name,
      providerHeading: providerInfo.heading,
      reportType,
      title: `${provider} ${reportType} Report`,
      generatedAt: new Date().toISOString(),
      summary,
      metrics,
      detailTitle,
      headers,
      rows,
      disclaimer:
        'This provider-formatted report is generated using OpsPilot application records. It is not connected to live AWS, Microsoft Azure or Google Cloud infrastructure.'
    };
  }, [provider, reportType, stats, analytics, servicePerformance, data]);

  const downloadJSON = () => {
    downloadFile(
      JSON.stringify(report, null, 2),
      `opspilot-${provider.toLowerCase()}-${reportType.toLowerCase().replace(/\s+/g, '-')}.json`,
      'application/json'
    );
  };

  const downloadCSV = () => {
    const rows = [
      [report.title],
      [`Provider: ${report.providerName}`],
      [`Report Type: ${report.reportType}`],
      [`Generated: ${new Date(report.generatedAt).toLocaleString()}`],
      [],
      ['REPORT SUMMARY'],
      ['Metric', 'Value'],
      ...report.metrics,
      [],
      [report.detailTitle],
      report.headers,
      ...report.rows
    ];

    const csv = rows.map(row =>
      row.map(value =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(',')
    ).join('\n');

    downloadFile(
      csv,
      `opspilot-${provider.toLowerCase()}-${reportType.toLowerCase().replace(/\s+/g, '-')}.csv`,
      'text/csv;charset=utf-8'
    );
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    let y = 18;

    doc.setFontSize(19);
    doc.text(report.title, 14, y);
    y += 11;

    doc.setFontSize(10);
    doc.text(`Provider: ${report.providerName}`, 14, y);
    y += 7;
    doc.text(`Report type: ${report.reportType}`, 14, y);
    y += 7;
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, y);
    y += 12;

    doc.setFontSize(14);
    doc.text('Report Summary', 14, y);
    y += 9;

    doc.setFontSize(10);

    report.metrics.forEach(([label, value]) => {
      doc.text(`${label}: ${value}`, 14, y);
      y += 7;

      if (y > 270) {
        doc.addPage();
        y = 18;
      }
    });

    y += 7;

    if (y > 260) {
      doc.addPage();
      y = 18;
    }

    doc.setFontSize(13);
    doc.text(report.detailTitle, 14, y);
    y += 9;

    doc.setFontSize(9);

    if (!report.rows.length) {
      doc.text('No records available.', 14, y);
      y += 7;
    }

    report.rows.forEach(row => {
      const line = row.join(' | ');
      const wrapped = doc.splitTextToSize(line, 180);

      if (y + wrapped.length * 5 > 270) {
        doc.addPage();
        y = 18;
      }

      doc.text(wrapped, 14, y);
      y += wrapped.length * 5 + 3;
    });

    y += 8;

    if (y > 265) {
      doc.addPage();
      y = 18;
    }

    doc.setFontSize(8);
    const disclaimer = doc.splitTextToSize(report.disclaimer, 180);
    doc.text(disclaimer, 14, y);

    doc.save(
      `opspilot-${provider.toLowerCase()}-${reportType.toLowerCase().replace(/\s+/g, '-')}.pdf`
    );
  };

  if (loading) {
    return <div className="loading">Calculating reliability metrics…</div>;
  }

  if (error) {
    return (
      <div className="analytics-error">
        <div className="banner-error">{error}</div>
        <button className="secondary-button" onClick={loadAnalytics}>
          <RefreshCw size={15} /> Retry
        </button>
      </div>
    );
  }

  const mttr = analytics.mttr?.minutes;

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">INSIGHTS · RELIABILITY REPORTING</div>
          <h1>Analytics</h1>
          <p>Understand incident patterns and the current service landscape.</p>
        </div>
        <button className="secondary-button" onClick={loadAnalytics}>
          <RefreshCw size={15} /> Refresh data
        </button>
      </div>

      <div className="stat-grid analytics-stats">
        <Metric icon={Server} label="Total services" value={stats.totalServices || 0} />
        <Metric icon={Activity} label="Total incidents" value={analytics.totalIncidents || 0} />
        <Metric icon={AlertTriangle} label="Open incidents" value={stats.openIncidents || 0} />
        <Metric icon={CheckCircle2} label="Resolved incidents" value={stats.resolvedIncidents || 0} />
        <Metric
          icon={Clock3}
          label="Average MTTR"
          value={mttr === null || mttr === undefined ? 'N/A' : `${mttr} min`}
        />
      </div>

      <div className="analytics-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Incident trends</h2>
              <p>Monthly incident records</p>
            </div>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#263246" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#91a0b5', fontSize: 12 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#91a0b5', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#111c2d', border: '1px solid #29384d', borderRadius: 10, color: '#e8eef8' }} />
                <Line type="monotone" dataKey="total" name="Incidents" stroke="#6b9df8" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Service health mix</h2>
              <p>Latest recorded service status</p>
            </div>
          </div>
          <div className="chart-wrap donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={health}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={93}
                  paddingAngle={4}
                  stroke="none"
                >
                  {health.map((item, index) => (
                    <Cell key={item.name} fill={HEALTH_COLORS[index % HEALTH_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#111c2d', border: '1px solid #29384d', borderRadius: 10, color: '#e8eef8' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <b>{stats.totalServices || 0}</b>
              <span>services</span>
            </div>
          </div>
          <div className="chart-legend">
            {health.map((item, index) => (
              <span key={item.name}>
                <i style={{ background: HEALTH_COLORS[index % HEALTH_COLORS.length] }} />
                {item.name} <b>{item.value}</b>
              </span>
            ))}
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Open incidents by severity</h2>
              <p>Distribution of unresolved incidents</p>
            </div>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severity} margin={{ top: 10, right: 12, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#263246" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#91a0b5', fontSize: 12 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#91a0b5', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#111c2d', border: '1px solid #29384d', borderRadius: 10, color: '#e8eef8' }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {severity.map((item, index) => (
                    <Cell key={item.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Critical incidents</h2>
              <p>Unresolved critical-severity records</p>
            </div>
          </div>
          <div className="critical-list">
            {criticalIncidents.length ? criticalIncidents.map(incident => (
              <div className="critical-item" key={incident._id}>
                <span className="critical-indicator" />
                <div>
                  <b>{incident.title}</b>
                  <small>
                    {incident.service?.name || 'Service'} · {incident.status}
                  </small>
                </div>
              </div>
            )) : (
              <div className="empty-state">No unresolved critical incidents.</div>
            )}
          </div>
        </section>
      </div>

      <section className="panel performance-panel">
        <div className="panel-heading">
          <div>
            <h2>Service performance</h2>
            <p>Current application records, not independently verified cloud telemetry.</p>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Environment</th>
                <th>Status</th>
                <th>Uptime record</th>
                <th>Latency</th>
                <th>Open incidents</th>
              </tr>
            </thead>
            <tbody>
              {servicePerformance.map(service => (
                <tr key={service._id}>
                  <td>{service.name}</td>
                  <td>{service.environment || '—'}</td>
                  <td>
                    <span className={`status-pill ${service.status}`}>
                      {service.status}
                    </span>
                  </td>
                  <td>{service.uptime ?? '—'}%</td>
                  <td>{service.latencyMs ?? '—'} ms</td>
                  <td>{service.openIncidents ?? 0}</td>
                </tr>
              ))}
              {!servicePerformance.length && (
                <tr><td colSpan="6">No service records available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel cloud-report-panel">
        <div className="panel-heading">
          <div>
            <h2><Cloud size={19} /> Cloud provider reporting</h2>
            <p>Generate provider-formatted reports using your OpsPilot workspace data.</p>
          </div>
          <span className="report-tag"><FileText size={15} /> Report generator</span>
        </div>

        <div className="report-controls">
          <label>
            Provider format
            <select value={provider} onChange={event => setProvider(event.target.value)}>
              <option value="AWS">Amazon Web Services (AWS)</option>
              <option value="Azure">Microsoft Azure</option>
              <option value="GCP">Google Cloud Platform (GCP)</option>
            </select>
          </label>

          <label>
            Report type
            <select value={reportType} onChange={event => setReportType(event.target.value)}>
              <option value="Reliability">Reliability report</option>
              <option value="Service Performance">Service performance</option>
              <option value="Incident Summary">Incident summary</option>
            </select>
          </label>
        </div>

        <div className="report-preview">
          <div className="report-preview-heading">
            <div>
              <span className="eyebrow">
                {provider} · {reportType.toUpperCase()}
              </span>
              <h3>{report.title}</h3>
              <p>{report.providerHeading}</p>
            </div>
            <Cloud size={25} />
          </div>

          <div className="report-summary-grid">
            {report.metrics.map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <b>{value}</b>
              </div>
            ))}
          </div>

          <h3>{report.detailTitle}</h3>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  {report.headers.map(header => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.rows.map((row, index) => (
                  <tr key={index}>
                    {row.map((value, cellIndex) => (
                      <td key={cellIndex}>{value}</td>
                    ))}
                  </tr>
                ))}
                {!report.rows.length && (
                  <tr>
                    <td colSpan={report.headers.length || 1}>
                      No records available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="report-disclaimer">{report.disclaimer}</p>
        </div>

        <div className="report-actions">
          <button className="secondary-button" onClick={downloadPDF}>
            <Download size={15} /> Export PDF
          </button>
          <button className="secondary-button" onClick={downloadCSV}>
            <Download size={15} /> Export CSV
          </button>
          <button className="primary-button" onClick={downloadJSON}>
            <Download size={15} /> Export JSON
          </button>
        </div>
      </section>

      <div className="panel reliability-note">
        <div className="insight-icon"><Activity size={18} /></div>
        <div>
          <b>Metric transparency</b>
          <p>
            Incident and service metrics are calculated from records stored in MongoDB.
            MTTR is calculated only for resolved incidents with valid creation and resolution
            timestamps. Uptime and latency are application records updated by the OpsPilot
            simulator; they are not verified production measurements.
          </p>
        </div>
      </div>
    </>
  );
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon blue"><Icon size={19} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
