import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import { useAuth } from '../context/AuthContext';

export default function SsoCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { verifySso } = useAuth();

  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('Verifying your Main Panel session...');
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const payload = searchParams.get('payload');
    const sig = searchParams.get('sig');

    if (!payload || !sig) {
      setStatus('error');
      setMessage('Missing SSO parameters. Please launch again from the Main Panel or sign in directly.');
      return;
    }

    verifySso(payload, sig)
      .then(() => {
        setStatus('success');
        setMessage('Authenticated! Redirecting to your Marketing Dashboard...');
        setTimeout(() => navigate('/dashboard', { replace: true }), 600);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.message || 'SSO verification failed.');
      });
  }, [searchParams, verifySso, navigate]);

  return (
    <AuthLayout
      title="Main Panel Auto-Login"
      subtitle="Connecting your Main Panel account with Marketing Automation."
      stepLabel="SSO"
      stepNumber="✓"
    >
      <div
        style={{
          padding: '28px 24px',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-card)',
          backgroundColor: 'var(--bg-canvas)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 14,
        }}
      >
        {status === 'verifying' && (
          <Loader2 size={36} color="var(--primary)" className="spin-icon" />
        )}
        {status === 'success' && <CheckCircle2 size={36} color="var(--success)" />}
        {status === 'error' && <AlertCircle size={36} color="var(--danger)" />}

        <div style={{ fontSize: 14.5, fontWeight: 500, color: 'var(--text-primary)' }}>
          {message}
        </div>

        {status === 'error' && (
          <Link to="/login" className="btn btn-primary" style={{ marginTop: 8 }}>
            Go to Direct Login
          </Link>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-icon {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </AuthLayout>
  );
}
