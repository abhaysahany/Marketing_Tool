import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Home,
  Image as ImageIcon,
  Save,
  Settings,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { useSettings } from '../context/SettingsContext';
import { API_BASE, getStoredToken } from '../services/api';
import './StrategyManagement.css';

export default function AdminSettings() {
  const navigate = useNavigate();
  const { settings, setSettingsData } = useSettings();

  const [projectName, setProjectName] = useState(settings.project_name || '');
  const [projectTagline, setProjectTagline] = useState(settings.project_tagline || '');
  const [supportEmail, setSupportEmail] = useState(settings.support_email || '');

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(settings.logo_url || '');
  const [removeLogo, setRemoveLogo] = useState(false);

  const [faviconFile, setFaviconFile] = useState(null);
  const [faviconPreview, setFaviconPreview] = useState(settings.favicon_url || '');
  const [removeFavicon, setRemoveFavicon] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setProjectName(settings.project_name || '');
    setProjectTagline(settings.project_tagline || '');
    setSupportEmail(settings.support_email || '');
    setLogoPreview(settings.logo_url || '');
    setFaviconPreview(settings.favicon_url || '');
  }, [settings]);

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setRemoveLogo(false);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleFaviconChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFaviconFile(file);
    setRemoveFavicon(false);
    setFaviconPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      formData.append('project_name', projectName.trim());
      formData.append('project_tagline', projectTagline.trim());
      formData.append('support_email', supportEmail.trim());
      if (logoFile) formData.append('logo', logoFile);
      if (faviconFile) formData.append('favicon', faviconFile);
      if (removeLogo) formData.append('remove_logo', '1');
      if (removeFavicon) formData.append('remove_favicon', '1');

      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/admin/settings`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update project settings.');
      }

      if (data.settings) {
        setSettingsData(data.settings);
      }
      setLogoFile(null);
      setFaviconFile(null);
      setRemoveLogo(false);
      setRemoveFavicon(false);
      setSuccess('Project branding and settings saved! Changes are live across the app.');
    } catch (err) {
      setError(err.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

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
        <span className="breadcrumb-current">Project Settings</span>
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
            <Settings size={18} />
          </div>
          <div>
            <h1 className="page-title">Project &amp; Branding Settings</h1>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
              Customize project name, logo, tagline, and favicon dynamically for each deployment (Root ID only).
            </p>
          </div>
        </div>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: 14 }}>{error}</div>}
      {success && (
        <div
          style={{
            marginBottom: 14,
            padding: '10px 14px',
            borderRadius: 8,
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <CheckCircle2 size={16} />
          <span>{success}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.75fr', gap: 18, alignItems: 'start' }}>
        <form className="surface-card" style={{ padding: 22 }} onSubmit={handleSubmit}>
          <h2 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>Project Identity &amp; Logos</h2>

          <div className="form-group">
            <label className="form-label">Project / Brand Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Acme Marketing Suite"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              required
              maxLength={80}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Project Tagline (shown on Login &amp; Register)</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="e.g. Top-quality lead generation, personalized lead nurturing, and higher conversion"
              value={projectTagline}
              onChange={(e) => setProjectTagline(e.target.value)}
              maxLength={220}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Support / Contact Email (Optional)</label>
            <input
              type="email"
              className="form-input"
              placeholder="e.g. support@yourcompany.com"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              maxLength={120}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 8 }}>
            <div
              style={{
                border: '1px dashed var(--border-color)',
                borderRadius: 8,
                padding: 14,
                backgroundColor: '#fafafa',
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Project Logo</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 10 }}>
                PNG, JPG, SVG or WEBP (max 2MB)
              </div>

              {logoPreview ? (
                <div style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img
                    src={logoPreview}
                    alt="Project logo preview"
                    style={{
                      width: 44,
                      height: 44,
                      objectFit: 'contain',
                      borderRadius: 6,
                      border: '1px solid var(--border-color)',
                      backgroundColor: '#fff',
                      padding: 4,
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '5px 10px', fontSize: 12, color: '#dc2626', borderColor: '#fecaca' }}
                    onClick={() => {
                      setLogoFile(null);
                      setLogoPreview('');
                      setRemoveLogo(true);
                    }}
                  >
                    <Trash2 size={13} />
                    <span>Remove</span>
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    marginBottom: 10,
                    fontSize: 12,
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <ImageIcon size={14} />
                  <span>Using default icon</span>
                </div>
              )}

              <label className="btn btn-outline" style={{ cursor: 'pointer', display: 'inline-flex', fontSize: 12.5 }}>
                <Upload size={14} />
                <span>Upload Logo</span>
                <input type="file" accept=".png,.jpg,.jpeg,.webp,.svg" onChange={handleLogoChange} hidden />
              </label>
            </div>

            <div
              style={{
                border: '1px dashed var(--border-color)',
                borderRadius: 8,
                padding: 14,
                backgroundColor: '#fafafa',
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Browser Favicon</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 10 }}>
                SVG, PNG, ICO or WEBP (max 1MB)
              </div>

              {faviconPreview ? (
                <div style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img
                    src={faviconPreview}
                    alt="Favicon preview"
                    style={{
                      width: 32,
                      height: 32,
                      objectFit: 'contain',
                      borderRadius: 6,
                      border: '1px solid var(--border-color)',
                      backgroundColor: '#fff',
                      padding: 4,
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '5px 10px', fontSize: 12, color: '#dc2626', borderColor: '#fecaca' }}
                    onClick={() => {
                      setFaviconFile(null);
                      setFaviconPreview('');
                      setRemoveFavicon(true);
                    }}
                  >
                    <Trash2 size={13} />
                    <span>Remove</span>
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    marginBottom: 10,
                    fontSize: 12,
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <ImageIcon size={14} />
                  <span>Using default favicon</span>
                </div>
              )}

              <label className="btn btn-outline" style={{ cursor: 'pointer', display: 'inline-flex', fontSize: 12.5 }}>
                <Upload size={14} />
                <span>Upload Favicon</span>
                <input type="file" accept=".png,.svg,.ico,.webp" onChange={handleFaviconChange} hidden />
              </label>
            </div>
          </div>

          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} />
              <span>{saving ? 'Saving Settings...' : 'Save Project Settings'}</span>
            </button>
          </div>
        </form>

        <div className="surface-card" style={{ padding: 20 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 600 }}>Live Branding Preview</h2>

          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Header Bar Preview</div>
          <div
            style={{
              border: '1px solid var(--border-color)',
              borderRadius: 8,
              padding: '10px 14px',
              backgroundColor: '#fff',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginBottom: 16,
            }}
          >
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Header preview logo"
                style={{ width: 28, height: 28, objectFit: 'contain', borderRadius: 6 }}
              />
            ) : (
              <span className="header-brand-icon">
                <Sparkles size={15} strokeWidth={2.2} />
              </span>
            )}
            <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
              {projectName || 'Marketing Suite'}
            </span>
          </div>

          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Login Page Caption Preview</div>
          <div
            style={{
              border: '1px solid #bfdbfe',
              borderRadius: 8,
              padding: 14,
              backgroundColor: '#eff6ff',
              fontSize: 12.5,
              color: '#1e3a8a',
              lineHeight: 1.5,
            }}
          >
            <div>
              {projectTagline ||
                'Top-quality lead generation, personalized lead nurturing, and higher conversion'}{' '}
              with <strong>{projectName || 'Marketing Suite'}</strong>
            </div>
            {supportEmail && (
              <div style={{ marginTop: 8, fontSize: 11.5, color: '#1d4ed8' }}>
                Support: {supportEmail}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
