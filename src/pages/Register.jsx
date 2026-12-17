import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Marketer',
    phone: '',
    business_name: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome aboard!"
      subtitle="To get started, we recommend setting up your account and answering a few quick details."
      stepLabel="Step"
      stepNumber="1"
    >
      {error && <div className="alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="reg-name">
            Name
          </label>
          <input
            id="reg-name"
            type="text"
            className="form-input"
            placeholder="Enter your full name"
            value={form.name}
            onChange={handleChange('name')}
            required
            autoFocus
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-email">
            Email Address
          </label>
          <input
            id="reg-email"
            type="email"
            className="form-input"
            placeholder="you@company.com"
            value={form.email}
            onChange={handleChange('email')}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-role">
            What role do you hold in your business?
          </label>
          <select
            id="reg-role"
            className="form-select"
            value={form.role}
            onChange={handleChange('role')}
            required
          >
            <option value="" disabled>
              Select your business role
            </option>
            <option value="Marketer">Marketer</option>
            <option value="Business Owner">Business Owner</option>
            <option value="Sales Manager">Sales Manager</option>
            <option value="Agency">Agency</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-phone">
            Phone number
          </label>
          <div className="input-group">
            <span className="input-group-prefix">IND +91</span>
            <input
              id="reg-phone"
              type="tel"
              placeholder="84399 92660"
              value={form.phone}
              onChange={handleChange('phone')}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-business">
            Business / Workspace Name
          </label>
          <input
            id="reg-business"
            type="text"
            className="form-input"
            placeholder="e.g. Sargi Boutique Shop"
            value={form.business_name}
            onChange={handleChange('business_name')}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-password">
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            className="form-input"
            placeholder="Minimum 6 characters"
            value={form.password}
            onChange={handleChange('password')}
            minLength={6}
            required
          />
        </div>

        <div className="auth-submit-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <span>{submitting ? 'Creating Account...' : 'Create Account & Continue'}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </form>

      <div className="auth-footer-switch">
        <span>Already have a Main Panel or Marketing account?</span>
        <Link to="/login" style={{ fontWeight: 500 }}>
          Sign in instead
        </Link>
      </div>
    </AuthLayout>
  );
}
