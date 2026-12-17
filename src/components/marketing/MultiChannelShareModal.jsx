import { useEffect, useState } from 'react';
import {
  Briefcase,
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  MessageCircle,
  QrCode,
  Send,
  Share2,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import WhatsAppConnectModal from '../whatsapp/WhatsAppConnectModal';

const CHANNELS = [
  { key: 'whatsapp', label: 'WhatsApp', color: '#16a34a', icon: MessageCircle },
  { key: 'facebook', label: 'Facebook', color: '#1877f2', icon: Globe },
  { key: 'instagram', label: 'Instagram', color: '#e1306c', icon: Camera },
  { key: 'telegram', label: 'Telegram', color: '#0ea5e9', icon: Send },
  { key: 'linkedin', label: 'LinkedIn', color: '#0a66c2', icon: Briefcase },
];

export default function MultiChannelShareModal({ item, onClose }) {
  const [channel, setChannel] = useState('facebook');
  const [caption, setCaption] = useState('');
  const [savedTexts, setSavedTexts] = useState([]);
  const [selectedTextId, setSelectedTextId] = useState('');
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [waGateway, setWaGateway] = useState({ status: 'disconnected', phone: '' });
  const [waTargetPhone, setWaTargetPhone] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [sendingDirect, setSendingDirect] = useState(false);

  useEffect(() => {
    if (!item) return;
    setCaption(item.text_body || `${item.title}\n#marketing #business #growth`);
    setStatusMsg('');

    apiRequest('/mt/library?content_type=text')
      .then((res) => setSavedTexts(res.items || []))
      .catch(() => {});

    apiRequest('/whatsapp-gateway/status')
      .then((res) => setWaGateway(res || { status: 'disconnected' }))
      .catch(() => {});
  }, [item]);

  if (!item) return null;

  const hasMedia = Boolean(item.image_path);
  const isVideo = item.content_type === 'video' || item.share_endpoint_type === 'video';
  const activeChannel = CHANNELS.find((c) => c.key === channel) || CHANNELS[0];

  const handleLoadText = (id) => {
    setSelectedTextId(id);
    const found = savedTexts.find((t) => String(t.id) === String(id));
    if (found) {
      setCaption(found.text_body || '');
    }
  };

  const handleCopyCaption = async () => {
    await navigator.clipboard?.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownloadImage = () => {
    if (!item.image_path) return;
    const link = document.createElement('a');
    link.href = item.image_path;
    link.download = `${(item.title || 'template').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.click();
  };

  const handleNativeShare = async () => {
    if (!navigator.share) {
      setStatusMsg('Native device share is not supported in this browser.');
      return;
    }
    try {
      const shareData = { title: item.title, text: caption };
      if (hasMedia && navigator.canShare) {
        const res = await fetch(item.image_path);
        const blob = await res.blob();
        const file = new File(
          [blob],
          isVideo ? 'marketing-video.mp4' : 'marketing-post.png',
          { type: blob.type || (isVideo ? 'video/mp4' : 'image/png') }
        );
        if (navigator.canShare({ files: [file] })) {
          shareData.files = [file];
        }
      }
      await navigator.share(shareData);
      setStatusMsg('Shared successfully via device share sheet!');
    } catch {
      // User cancelled native share
    }
  };

  const handleDirectWhatsAppSend = async () => {
    if (!waTargetPhone.trim()) {
      setStatusMsg('Please enter a recipient WhatsApp mobile number first.');
      return;
    }
    setSendingDirect(true);
    setStatusMsg('');
    try {
      const res = await apiRequest('/whatsapp-gateway/send', {
        method: 'POST',
        body: JSON.stringify({
          phone: waTargetPhone.trim(),
          message: caption,
          image_path: !isVideo && hasMedia ? item.image_path : null,
        }),
      });
      setStatusMsg(res.message || `Sent directly to ${waTargetPhone}!`);
    } catch (err) {
      if (err.data?.code === 'WHATSAPP_NOT_CONNECTED') {
        setWaGateway({ status: 'disconnected', phone: '' });
        setQrModalOpen(true);
      } else {
        setStatusMsg(err.message || 'Direct WhatsApp send failed.');
      }
    } finally {
      setSendingDirect(false);
    }
  };

  const handlePublish = async () => {
    setSharing(true);
    setStatusMsg('');
    try {
      await navigator.clipboard?.writeText(caption);

      // Generate/update public Open Graph share URL
      let shareUrl = isVideo
        ? `${window.location.origin}/share/video/${item.id}`
        : `${window.location.origin}/share/template/${item.id}`;
      if (!isVideo) {
        try {
          const res = await apiRequest(`/mt/library/${item.id}/share-link`, {
            method: 'POST',
            body: JSON.stringify({ caption }),
          });
          if (res.share_url) shareUrl = res.share_url;
        } catch {
          // Fallback to origin URL
        }
      }

      const encodedText = encodeURIComponent(caption);
      const encodedUrl = encodeURIComponent(shareUrl);

      if (channel === 'facebook') {
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
          '_blank',
          'noopener,noreferrer'
        );
        setStatusMsg('Facebook Share Composer opened with your Open Graph post link & caption.');
      } else if (channel === 'whatsapp') {
        const waMessage = hasMedia ? `${caption}\n\n${shareUrl}` : caption;
        window.open(
          `https://wa.me/?text=${encodeURIComponent(waMessage)}`,
          '_blank',
          'noopener,noreferrer'
        );
        setStatusMsg('WhatsApp opened with your message and post preview link.');
      } else if (channel === 'telegram') {
        window.open(
          `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
          '_blank',
          'noopener,noreferrer'
        );
        setStatusMsg('Telegram opened with your post link & caption.');
      } else if (channel === 'linkedin') {
        window.open(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
          '_blank',
          'noopener,noreferrer'
        );
        setStatusMsg('LinkedIn Share opened (caption copied to clipboard).');
      } else if (channel === 'instagram') {
        if (navigator.share) {
          await handleNativeShare();
        } else {
          window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
          setStatusMsg('Caption copied! Instagram Web does not support URL sharers — paste your caption on Instagram.');
        }
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ maxWidth: 780 }}>
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
            Multi-Channel Share &amp; Publish
          </h2>
          <button type="button" className="header-icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {CHANNELS.map((ch) => {
              const Icon = ch.icon;
              const isActive = channel === ch.key;
              return (
                <button
                  key={ch.key}
                  type="button"
                  onClick={() => {
                    setChannel(ch.key);
                    setStatusMsg('');
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    padding: '7px 14px',
                    borderRadius: 'var(--radius-pill)',
                    border: `1px solid ${isActive ? ch.color : 'var(--border-color)'}`,
                    backgroundColor: isActive ? `${ch.color}15` : 'var(--bg-surface)',
                    color: isActive ? ch.color : 'var(--text-secondary)',
                    fontFamily: 'inherit',
                    fontSize: 12.5,
                    fontWeight: isActive ? 600 : 500,
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={14} />
                  <span>{ch.label}</span>
                </button>
              );
            })}
          </div>

          {statusMsg && <div className="alert-success">{statusMsg}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: hasMedia ? '1.15fr 0.85fr' : '1fr', gap: 18 }}>
            <div>
              {savedTexts.length > 0 && (
                <div className="form-group">
                  <label className="form-label">Load Caption from Text Library (Optional)</label>
                  <select
                    className="form-select"
                    value={selectedTextId}
                    onChange={(e) => handleLoadText(e.target.value)}
                  >
                    <option value="" disabled>
                      Select saved caption from Text Library
                    </option>
                    {savedTexts.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Post Caption &amp; Hashtags *</label>
                <textarea
                  className="form-input"
                  style={{ height: 155, paddingTop: 10 }}
                  placeholder="Write your post caption, offer details, and #hashtags..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                />
              </div>

              {channel === 'whatsapp' && (
                <div
                  style={{
                    marginTop: 12,
                    padding: 12,
                    borderRadius: 8,
                    border: '1px solid #bbf7d0',
                    background: '#f0fdf4',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: '#166534' }}>
                      Direct Send via Connected WhatsApp
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '4px 9px', fontSize: 11.5 }}
                      onClick={() => setQrModalOpen(true)}
                    >
                      <QrCode size={13} />
                      <span>
                        {waGateway.status === 'connected'
                          ? `Connected (+${waGateway.phone})`
                          : 'Connect WhatsApp QR'}
                      </span>
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Recipient mobile e.g. 9876543210"
                      value={waTargetPhone}
                      onChange={(e) => setWaTargetPhone(e.target.value)}
                      style={{ flex: 1, height: 36 }}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ backgroundColor: '#16a34a', height: 36, padding: '0 12px', fontSize: 12.5 }}
                      onClick={waGateway.status === 'connected' ? handleDirectWhatsAppSend : () => setQrModalOpen(true)}
                      disabled={sendingDirect}
                    >
                      <Send size={13} />
                      <span>{sendingDirect ? 'Sending...' : waGateway.status === 'connected' ? 'Send Now' : 'Scan QR'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {hasMedia && (
              <div
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  overflow: 'hidden',
                  background: 'var(--bg-canvas)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {isVideo ? (
                  <video
                    src={item.image_path}
                    controls
                    style={{ width: '100%', aspectRatio: '16 / 9', background: '#000', display: 'block' }}
                  />
                ) : (
                  <img
                    src={item.image_path}
                    alt={item.title}
                    style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block' }}
                  />
                )}
                <div style={{ padding: '8px 12px', fontSize: 12, fontWeight: 600, background: '#fff', borderTop: '1px solid var(--border-color)' }}>
                  {item.title}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-ghost" onClick={handleCopyCaption}>
              {copied ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy Caption'}</span>
            </button>
            {hasMedia && (
              <button type="button" className="btn btn-outline" onClick={handleDownloadImage}>
                <Download size={14} />
                <span>{isVideo ? 'Download Video' : 'Download Image'}</span>
              </button>
            )}
            {typeof navigator !== 'undefined' && Boolean(navigator.share) && (
              <button type="button" className="btn btn-ghost" onClick={handleNativeShare}>
                <Share2 size={14} />
                <span>Device Share</span>
              </button>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ backgroundColor: activeChannel.color }}
            onClick={handlePublish}
            disabled={sharing}
          >
            <ExternalLink size={14} />
            <span>{sharing ? 'Opening...' : `Share on ${activeChannel.label}`}</span>
          </button>
        </div>
      </div>

      <WhatsAppConnectModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        onConnected={(info) => setWaGateway(info || { status: 'disconnected', phone: '' })}
      />
    </div>
  );
}
