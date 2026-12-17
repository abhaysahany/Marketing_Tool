import { TrendingUp } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import './AuthLayout.css';

export default function AuthLayout({
  title,
  subtitle,
  stepLabel = 'SSO Enabled',
  stepNumber = '1',
  children,
}) {
  const { settings } = useSettings();
  return (
    <div className="auth-split">
      <div className="auth-left">
        <div className="auth-topbar">
          <div className="auth-brand">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.project_name || 'Logo'}
                style={{ width: 28, height: 28, objectFit: 'contain', borderRadius: 6 }}
              />
            ) : (
              <span className="auth-brand-icon">
                <TrendingUp size={16} strokeWidth={2.5} />
              </span>
            )}
            <span>{settings.project_name || 'Marketing Automation'}</span>
          </div>
          <div className="auth-step-badge">
            <span>{stepLabel}</span>
            <span className="auth-step-circle">{stepNumber}</span>
          </div>
        </div>

        <div className="auth-form-wrap">
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-preview-stack">
          <div className="auth-preview-float">
            <div className="auth-float-row">
              <span style={{ fontWeight: 600, color: '#111827' }}>New Leads</span>
              <span className="auth-float-pill">+24.8%</span>
            </div>
            <div className="auth-float-row">
              <span>WhatsApp &amp; SMS Campaigns</span>
              <span className="auth-float-pill">+18.2%</span>
            </div>
            <div className="auth-float-row">
              <span>Main Panel SSO Sync</span>
              <span className="auth-float-pill">Active</span>
            </div>
          </div>

          <div className="auth-preview-back">
            <div className="auth-preview-sidebar">
              <div className="auth-preview-dot" />
              <div className="auth-preview-line active" />
              <div className="auth-preview-line" style={{ width: '90%' }} />
              <div className="auth-preview-line" style={{ width: '70%' }} />
              <div className="auth-preview-line" style={{ width: '80%' }} />
            </div>
            <div className="auth-preview-charts">
              <div className="auth-preview-bars">
                <div className="auth-preview-bar" style={{ width: '85%' }} />
                <div className="auth-preview-bar" style={{ width: '65%' }} />
                <div className="auth-preview-bar" style={{ width: '45%' }} />
              </div>
              <div className="auth-preview-donut-row">
                <div className="auth-preview-donut" />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="auth-preview-line" style={{ width: '80%' }} />
                  <div className="auth-preview-line" style={{ width: '60%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="auth-right-caption">
          {settings.project_tagline ||
            'Top-quality lead generation, personalized lead nurturing, and higher conversion'}{' '}
          with {settings.project_name || 'Marketing Automation'}
        </p>
      </div>
    </div>
  );
}
