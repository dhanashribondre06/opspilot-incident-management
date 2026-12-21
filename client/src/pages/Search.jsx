
import { useState } from 'react';
import { Search as SearchIcon, Server, AlertTriangle, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const search = async event => {
    event.preventDefault();

    if (!query.trim()) return;

    try {
      setLoading(true);
      setError('');
      const response = await api.get('/search', {
        params: { q: query.trim() }
      });
      setResults(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">WORKSPACE · DISCOVERY</div>
          <h1>Global Search</h1>
          <p>Search services, incidents and available reports.</p>
        </div>
      </div>

      <section className="panel global-search-panel">
        <form className="global-search-form" onSubmit={search}>
          <SearchIcon size={19} />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search services, incidents or reports..."
          />
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>
      </section>

      {error && <div className="banner-error">{error}</div>}

      {results && (
        <div className="search-results">
          <section className="panel operations-panel">
            <div className="panel-heading">
              <h2><Server size={18} /> Services ({results.services.length})</h2>
            </div>
            {results.services.length ? results.services.map(service => (
              <button
                className="search-result"
                key={service._id}
                onClick={() => navigate('/services')}
              >
                <Server size={17} />
                <span><b>{service.name}</b><small>{service.environment} · {service.status}</small></span>
              </button>
            )) : <div className="empty-state">No matching services.</div>}
          </section>

          <section className="panel operations-panel">
            <div className="panel-heading">
              <h2><AlertTriangle size={18} /> Incidents ({results.incidents.length})</h2>
            </div>
            {results.incidents.length ? results.incidents.map(incident => (
              <button
                className="search-result"
                key={incident._id}
                onClick={() => navigate('/incidents')}
              >
                <AlertTriangle size={17} />
                <span>
                  <b>{incident.title}</b>
                  <small>{incident.service?.name || 'Service'} · {incident.status} · {incident.severity}</small>
                </span>
              </button>
            )) : <div className="empty-state">No matching incidents.</div>}
          </section>

          <section className="panel operations-panel">
            <div className="panel-heading">
              <h2><FileText size={18} /> Reports ({results.reports.length})</h2>
            </div>
            {results.reports.length ? results.reports.map(item => (
              <button
                className="search-result"
                key={item.path}
                onClick={() => navigate(item.path)}
              >
                <FileText size={17} />
                <span><b>{item.title}</b><small>Open analytics</small></span>
              </button>
            )) : <div className="empty-state">No matching reports.</div>}
          </section>
        </div>
      )}
    </>
  );
}
