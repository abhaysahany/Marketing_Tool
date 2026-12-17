import { ChevronRight, Home, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';

export default function ModulePlaceholder({ section, title, description }) {
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>{section}</span>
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
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
            }}
          >
            <Layers size={18} />
          </div>
          <h1 className="page-title">{title}</h1>
        </div>
      </div>

      <div
        className="surface-card"
        style={{
          minHeight: 420,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: 36,
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            backgroundColor: 'var(--primary-soft)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 18,
          }}
        >
          <Layers size={30} />
        </div>
        <h2 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 600 }}>{title}</h2>
        <p style={{ margin: '0 0 20px', maxWidth: 440, fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          {description || 'This module is ready for Phase 2 implementation. Your authentication, SSO, and workspace shell are active.'}
        </p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </div>
    </AppLayout>
  );
}
