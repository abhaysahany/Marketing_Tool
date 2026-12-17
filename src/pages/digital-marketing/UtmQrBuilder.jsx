import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, ChevronRight, Copy, Download, Home, Link2, QrCode, Scissors } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { apiRequest } from '../../services/api';

export default function UtmQrBuilder() {
  const navigate = useNavigate();

  const [baseUrl, setBaseUrl] = useState('https://yourwebsite.com/offer');
  const [source, setSource] = useState('');
  const [medium, setMedium] = useState('');
  const [campaign, setCampaign] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [shortenedUrl, setShortenedUrl] = useState('');
  const [shortening, setShortening] = useState(false);

  const buildUtmUrl = () => {
    try {
      const url = new URL(baseUrl.trim() || 'https://example.com');
      if (source.trim()) url.searchParams.set('utm_source', source.trim());
      if (medium.trim()) url.searchParams.set('utm_medium', medium.trim());
      if (campaign.trim()) url.searchParams.set('utm_campaign', campaign.trim());
      return url.toString();
    } catch {
      return baseUrl;
    }
  };

  const finalUrl = buildUtmUrl();
  const activeDisplayUrl = shortenedUrl || finalUrl;

  useEffect(() => {
    setShortenedUrl('');
  }, [baseUrl, source, medium, campaign]);

  useEffect(() => {
    if (!activeDisplayUrl) return;
    QRCode.toDataURL(activeDisplayUrl, { width: 280, margin: 2 })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [activeDisplayUrl]);

  const handleShorten = async () => {
    setShortening(true);
    try {
      const res = await apiRequest('/short-urls', {
        method: 'POST',
        body: JSON.stringify({
          original_url: finalUrl,
          title: campaign.trim() ? `UTM: ${campaign.trim()}` : 'UTM Campaign Link',
        }),
      });
      if (res.short_url?.short_link) {
        setShortenedUrl(res.short_url.short_link);
      }
    } finally {
      setShortening(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(activeDisplayUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${(campaign || 'campaign').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-qr.png`;
    link.click();
  };

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Link &amp; QR Tools</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">UTM &amp; QR Builder</span>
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
            <Link2 size={18} />
          </div>
          <h1 className="page-title">UTM Link &amp; QR Code Builder</h1>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 18, alignItems: 'start' }}>
        <div className="surface-card" style={{ padding: 22 }}>
          <h2 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>Campaign Link Parameters</h2>

          <div className="form-group">
            <label className="form-label">Destination Website URL *</label>
            <input
              type="url"
              className="form-input"
              placeholder="e.g. https://yourwebsite.com/weekend-offer"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Campaign Source (utm_source)</label>
              <select className="form-select" value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="" disabled>Select traffic source</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
                <option value="telegram">Telegram</option>
                <option value="linkedin">LinkedIn</option>
                <option value="google">Google</option>
                <option value="flyer">Printed Flyer / QR</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Campaign Medium (utm_medium)</label>
              <select className="form-select" value={medium} onChange={(e) => setMedium(e.target.value)}>
                <option value="" disabled>Select medium</option>
                <option value="social">Social Post</option>
                <option value="broadcast">WhatsApp Broadcast</option>
                <option value="cpc">Paid Ads (CPC)</option>
                <option value="email">Email</option>
                <option value="qr_code">QR Code</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Campaign Name (utm_campaign)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. weekend_sale_2026"
              value={campaign}
              onChange={(e) => setCampaign(e.target.value)}
            />
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 8,
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
              {shortenedUrl ? 'SHORTENED TRACKABLE URL' : 'GENERATED TRACKABLE URL'}
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: 12.5, wordBreak: 'break-all', marginBottom: 12 }}>
              {activeDisplayUrl}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied URL' : 'Copy Link'}</span>
              </button>
              <button type="button" className="btn btn-outline" onClick={handleShorten} disabled={shortening}>
                <Scissors size={14} />
                <span>{shortening ? 'Shortening...' : 'Shorten URL'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="surface-card" style={{ padding: 22, textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 15, marginBottom: 14 }}>
            <QrCode size={17} color="var(--primary)" />
            <span>Campaign QR Code</span>
          </div>
          {qrDataUrl && (
            <div style={{ marginBottom: 16 }}>
              <img
                src={qrDataUrl}
                alt="Campaign QR Code"
                style={{
                  width: 220,
                  height: 220,
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: 8,
                  background: '#fff',
                }}
              />
            </div>
          )}
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 16 }}>
            Download this QR code and place it on posters, brochures, or WhatsApp flyers.
          </p>
          <button type="button" className="btn btn-outline" style={{ width: '100%' }} onClick={handleDownloadQr}>
            <Download size={15} />
            <span>Download QR Code (PNG)</span>
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
