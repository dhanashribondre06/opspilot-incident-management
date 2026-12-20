
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  RadioTower,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, register } = useAuth();

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: 'demo@opspilot.dev',
    password: 'OpsPilotDemo!2026'
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      if (mode === 'login') {
        await login({
          email: form.email,
          password: form.password
        });
      } else {
        await register(form);
      }

      // Redirect to Dashboard after successful authentication
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to connect. Check that the API server is running.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-decoration">
        <div className="auth-orbit orbit-one" />
        <div className="auth-orbit orbit-two" />

        <div className="auth-copy">
          <div className="brand auth-brand">
            <div className="brand-mark">
              <RadioTower size={21} />
            </div>

            <div>
              <b>OpsPilot</b>
              <small>RELIABILITY CLOUD</small>
            </div>
          </div>

          <div className="auth-headline">
            Keep your systems
            <br />
            <em>one step ahead.</em>
          </div>

          <p>
            One command centre for service health, incident response
            and engineering reliability.
          </p>

          <div className="auth-proof">
            <ShieldCheck size={17} />
            Built for calm, accountable incident response.
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">
            <RadioTower size={22} />
            OpsPilot
          </div>

          <div className="eyebrow">ENGINEERING WORKSPACE</div>

          <h1>
            {mode === 'login'
              ? 'Welcome back'
              : 'Create your workspace'}
          </h1>

          <p className="muted">
            {mode === 'login'
              ? 'Sign in to continue to your reliability overview.'
              : 'Create an account to start managing incidents.'}
          </p>

          <form onSubmit={submit} className="form-stack">
            {mode === 'register' && (
              <label>
                Full name
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Your name"
                />
              </label>
            )}

            <label>
              Work email
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                placeholder="you@company.com"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                minLength="8"
                required
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
              />
            </label>

            {error && (
              <div className="form-error">
                {error}
              </div>
            )}

            <button
              className="primary-button full-button"
              disabled={busy}
            >
              {busy
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Sign in to OpsPilot'
                  : 'Create account'}

              <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth-switch">
            {mode === 'login'
              ? 'New to OpsPilot?'
              : 'Already have an account?'}

            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
            >
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </div>

          <div className="demo-hint">
            <b>Demo access</b>
            <span>demo@opspilot.dev</span>
            <span>OpsPilotDemo!2026</span>
            <small>
              Demo credentials work after running the seed command.
            </small>
          </div>
        </div>

        <div className="auth-footer">
          © 2026 OpsPilot · Assessment demonstration
        </div>
      </div>
    </div>
  );
}
