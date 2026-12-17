import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  LogOut,
  MessageCircle,
  QrCode,
  RefreshCw,
  Smartphone,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function WhatsAppConnectModal({ open, onClose, onConnected }) {
  const [status, setStatus] = useState('loading'); // loading | disconnected | qr_ready | connected | gateway_offline
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const checkStatus = useCallback(async () => {
    try {
      const res = await apiRequest('/whatsapp-gateway/status');
      setStatus(res.status || 'disconnected');
      setQrDataUrl(res.qr_data_url || '');
      setPhone(res.phone || '');
      setName(res.name || '');
      setError('');

      if (res.status === 'connected') {
        onConnected?.(res);
      }
      return res;
    } catch (err) {
      setError(err.message || 'Failed to check WhatsApp status.');
      return null;
    }
  }, [onConnected]);

  const startQrSession = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      const res = await apiRequest('/whatsapp-gateway/connect', { method: 'POST' });
      setStatus(res.status || 'connecting');
      setQrDataUrl(res.qr_data_url || '');
      setPhone(res.phone || '');
      setName(res.name || '');
      if (res.status === 'connected') {
        onConnected?.(res);
      }
    } catch (err) {
      setStatus('gateway_offline');
      setError(err.message || 'WhatsApp Gateway server is offline.');
    } finally {
      setBusy(false);
    }
  }, [onConnected]);

  useEffect(() => {
    if (!open) return undefined;

    let active = true;
    (async () => {
      const current = await checkStatus();
      if (!active) return;
      if (current && current.gateway_online && current.status === 'disconnected') {
        await startQrSession();
      }
    })();

    const timer = setInterval(() => {
      checkStatus();
    }, 3000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [open, checkStatus, startQrSession]);

  const handleDisconnect = async () => {
    if (!window.confirm('Disconnect your linked WhatsApp account?')) return;
    setBusy(true);
    try {
      await apiRequest('/whatsapp-gateway/logout', { method: 'POST' });
      setStatus('disconnected');
      setQrDataUrl('');
      setPhone('');
      setName('');
      onConnected?.({ status: 'disconnected', phone: '' });
    } catch (err) {
      setError(err.message || 'Could not disconnect.');
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="modal-backdrop" style={{ zIndex: 1100 }} onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: 460, width: '94vw' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: '#dcfce7',
                color: '#15803d',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <QrCode size={16} />
            </span>
            <h3 style={{ margin: 0, fontSize: 16 }}>Connect Your WhatsApp</h3>
          </div>
          <button type="button" className="header-icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ textAlign: 'center', padding: '18px 22px' }}>
          {error && (
            <div className="alert-error" style={{ marginBottom: 14, textAlign: 'left' }}>
              {error}
            </div>
          )}

          {status === 'connected' ? (
            <div style={{ padding: '10px 0' }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: '50%',
                  background: '#dcfce7',
                  color: '#16a34a',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 10,
                }}
              >
                <CheckCircle2 size={28} />
              </div>
              <h4 style={{ margin: '0 0 4px', fontSize: 16, color: '#111827' }}>
                WhatsApp Connected
              </h4>
              <p style={{ margin: '0 0 14px', fontSize: 13, color: '#475569' }}>
                {name ? `${name} • ` : ''}+{phone}
              </p>
              <p style={{ margin: '0 0 16px', fontSize: 12.5, color: '#64748b' }}>
                Now you can send WhatsApp messages &amp; images directly from Contacts and Template Library without leaving this website.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ color: '#dc2626', borderColor: '#fecaca' }}
                  onClick={handleDisconnect}
                  disabled={busy}
                >
                  <LogOut size={14} />
                  <span>Disconnect</span>
                </button>
                <button type="button" className="btn btn-primary" onClick={onClose}>
                  <span>Done</span>
                </button>
              </div>
            </div>
          ) : status === 'gateway_offline' ? (
            <div style={{ padding: '10px 0', textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#b45309', fontWeight: 600, marginBottom: 8 }}>
                <AlertTriangle size={18} />
                <span>WhatsApp Gateway Offline</span>
              </div>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: '#475569', lineHeight: 1.5 }}>
                To scan a QR code and send messages directly from the website, start the Node.js gateway service:
              </p>
              <pre
                style={{
                  background: '#0f172a',
                  color: '#e2e8f0',
                  padding: '10px 12px',
                  borderRadius: 8,
                  fontSize: 12,
                  overflowX: 'auto',
                  marginBottom: 14,
                }}
              >
                cd whatsapp-gateway && npm start
              </pre>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-outline" onClick={onClose}>Close</button>
                <button type="button" className="btn btn-primary" onClick={startQrSession} disabled={busy}>
                  <RefreshCw size={14} />
                  <span>Retry Connection</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              {qrDataUrl ? (
                <div
                  style={{
                    display: 'inline-block',
                    padding: 12,
                    borderRadius: 12,
                    border: '1px solid var(--border-color)',
                    background: '#fff',
                    marginBottom: 14,
                  }}
                >
                  <img
                    src={qrDataUrl}
                    alt="WhatsApp QR Code"
                    style={{ width: 220, height: 220, display: 'block' }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    width: 220,
                    height: 220,
                    margin: '0 auto 14px',
                    borderRadius: 12,
                    border: '1px dashed var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    color: '#64748b',
                    fontSize: 13,
                  }}
                >
                  <RefreshCw size={22} className="spin" />
                  <span>{busy ? 'Generating QR Code...' : 'Waiting for QR Code...'}</span>
                </div>
              )}

              <div
                style={{
                  textAlign: 'left',
                  background: '#f8fafc',
                  borderRadius: 8,
                  padding: '10px 14px',
                  fontSize: 12.5,
                  color: '#334155',
                  lineHeight: 1.6,
                  marginBottom: 12,
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Smartphone size={14} />
                  <span>How to scan:</span>
                </div>
                1. Open <strong>WhatsApp</strong> on your phone.<br />
                2. Tap <strong>Menu (⋮) / Settings → Linked Devices</strong>.<br />
                3. Tap <strong>Link a Device</strong> and scan this QR code.
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11.5, color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <MessageCircle size={13} />
                  <span>Auto-checking every 3s...</span>
                </span>
                <button type="button" className="btn btn-outline" onClick={startQrSession} disabled={busy}>
                  <RefreshCw size={13} />
                  <span>Refresh QR</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
