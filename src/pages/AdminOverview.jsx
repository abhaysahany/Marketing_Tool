import { useEffect, useState } from 'react';
import { ChevronRight, Home, ShieldCheck, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function AdminOverview({ title }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiRequest('/admin/overview')
      .then((res) => setStats(res))
      .catch(() => setStats(null));
  }, []);

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Administration</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">{title}</span>
      </div>

      <div className="page-header">
        <div className="page-header-left">
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              backgroundColor: 'var(--primary-soft)',
              border: '1px solid #c7d2fe',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
            }}
          >
            <ShieldCheck size={18} />
          </div>
          <h1 className="page-title">{title}</h1>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div className="surface-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Workspace Users</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
            {stats ? stats.total_users : '—'}
          </div>
        </div>
        <div className="surface-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Root Admins</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
            {stats ? stats.admin_users : '—'}
          </div>
        </div>
        <div className="surface-card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>SSO Linked Users</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
            {stats ? stats.sso_linked_users : '—'}
          </div>
        </div>
      </div>

      <div className="surface-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <Users size={18} color="var(--primary)" />
          <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Root Admin Permissions Active</h2>
        </div>
        <p style={{ margin: '0 0 16px', fontSize: 13.5, color: 'var(--text-muted)' }}>
          Logged in as <strong>{user?.email}</strong> ({user?.main_panel_user_id || 'Direct Root ID'}). Only Root Admin accounts can access these routes and APIs.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(user?.permissions || []).map((perm) => (
            <span
              key={perm}
              style={{
                padding: '5px 12px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {perm}
            </span>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
