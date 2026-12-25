import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    role: 'customer', vendorName: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await register(form);
      navigate(user.role === 'vendor' ? '/vendor' : '/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page narrow">
      <form className="panel" onSubmit={handleSubmit}>
        <h2>Create your account</h2>
        <p className="muted">Shop fresh produce, or sell your own harvest.</p>

        {error && <div className="alert">{error}</div>}

        <label className="field">
          <span>Full name</span>
          <input
            className="input" required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>

        <label className="field">
          <span>Email</span>
          <input
            className="input" type="email" required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>

        <label className="field">
          <span>Password (min 6 characters)</span>
          <input
            className="input" type="password" minLength={6} required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>

        <label className="field">
          <span>I want to</span>
          <select
            className="input"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="customer">Buy produce (Customer)</option>
            <option value="vendor">Sell produce (Vendor)</option>
          </select>
        </label>

        {form.role === 'vendor' && (
          <label className="field">
            <span>Shop name</span>
            <input
              className="input" placeholder="e.g. Green Basket"
              value={form.vendorName}
              onChange={(e) => setForm({ ...form, vendorName: e.target.value })}
            />
          </label>
        )}

        <button className="btn btn-primary full" disabled={busy}>
          {busy ? 'Creating…' : 'Create account'}
        </button>

        <p className="muted center">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
