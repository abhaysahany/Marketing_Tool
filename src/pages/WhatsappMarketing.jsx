import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  FileText,
  Film,
  Home,
  Image as ImageIcon,
  MessageCircle,
  QrCode,
  Search,
  Send,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import WhatsAppConnectModal from '../components/whatsapp/WhatsAppConnectModal';
import { apiRequest } from '../services/api';
import './StrategyManagement.css';
import './WhatsappMarketing.css';

const MAX_RECIPIENTS = 10;

export default function WhatsappMarketing() {
  const navigate = useNavigate();

  // Step 1 & 2: Content Type (image | text | video) & Category
  const [contentType, setContentType] = useState('image');
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // WhatsApp Gateway QR State
  const [waGateway, setWaGateway] = useState({ status: 'disconnected', phone: '' });
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [pendingItem, setPendingItem] = useState(null);

  // Step 4: Send to Contacts Modal (Max 10)
  const [sendItem, setSendItem] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [contacts, setContacts] = useState([]);
  const [contactLists, setContactLists] = useState([]);
  const [contactSearch, setContactSearch] = useState('');
  const [contactListFilter, setContactListFilter] = useState('');
  const [selectedContactIds, setSelectedContactIds] = useState([]);
  const [sending, setSending] = useState(false);
  const [sendProgress, setSendProgress] = useState('');

  const loadGatewayStatus = useCallback(async () => {
    try {
      const res = await apiRequest('/whatsapp-gateway/status');
      setWaGateway(res || { status: 'disconnected', phone: '' });
      return res;
    } catch {
      return { status: 'disconnected', phone: '' };
    }
  }, []);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('content_type', contentType);
      if (selectedCategoryId) params.set('category_id', selectedCategoryId);
      if (search.trim()) params.set('search', search.trim());

      const endpoint =
        contentType === 'video'
          ? `/mt/contents?${params.toString()}`
          : `/mt/library?${params.toString()}`;

      const [catRes, contentRes] = await Promise.all([
        apiRequest('/mt/categories'),
        apiRequest(endpoint),
      ]);

      setCategories(catRes.categories || []);
      setItems(
        contentType === 'video'
          ? contentRes.contents || []
          : contentRes.items || [],
      );
    } catch (err) {
      setError(err.message || 'Failed to load WhatsApp marketing content.');
    } finally {
      setLoading(false);
    }
  }, [contentType, selectedCategoryId, search]);

  const loadContacts = useCallback(async () => {
    try {
      const [cRes, lRes] = await Promise.all([
        apiRequest('/contacts'),
        apiRequest('/contacts/lists'),
      ]);
      setContacts(cRes.contacts || []);
      setContactLists(lRes.lists || []);
    } catch {
      // Ignore if contacts fail
    }
  }, []);

  useEffect(() => {
    loadGatewayStatus();
    loadContacts();
  }, [loadGatewayStatus, loadContacts]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const openSendModalFor = (item) => {
    setSendItem(item);
    setSelectedContactIds([]);
    setContactSearch('');
    setSendProgress('');

    if (contentType === 'text') {
      setMessageText(item.text_body || item.title || '');
    } else if (contentType === 'video') {
      const shareUrl = `${window.location.origin}/share/video/${item.id}`;
      setMessageText(`${item.title}\n\nWatch Video: ${shareUrl}`);
    } else {
      setMessageText(item.title || '');
    }
  };

  const handleSelectContent = async (item) => {
    setError('');
    const gw = await loadGatewayStatus();
    if (gw?.status === 'connected') {
      openSendModalFor(item);
    } else {
      setPendingItem(item);
      setQrModalOpen(true);
    }
  };

  const handleQrConnected = (info) => {
    setWaGateway(info || { status: 'disconnected', phone: '' });
    if (info?.status === 'connected' && pendingItem) {
      const next = pendingItem;
      setPendingItem(null);
      setQrModalOpen(false);
      openSendModalFor(next);
    }
  };

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      if (contactListFilter && String(c.contact_list_id) !== String(contactListFilter)) {
        return false;
      }
      if (!contactSearch.trim()) return true;
      const q = contactSearch.toLowerCase();
      return (
        String(c.name || '').toLowerCase().includes(q) ||
        String(c.phone || '').toLowerCase().includes(q) ||
        String(c.company_name || '').toLowerCase().includes(q)
      );
    });
  }, [contacts, contactListFilter, contactSearch]);

  const toggleContact = (id) => {
    setSelectedContactIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= MAX_RECIPIENTS) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSelectUpToTen = () => {
    const firstTen = filteredContacts.slice(0, MAX_RECIPIENTS).map((c) => c.id);
    setSelectedContactIds(firstTen);
  };

  const handleBatchSend = async (e) => {
    e.preventDefault();
    if (!sendItem || selectedContactIds.length === 0) return;

    const recipients = contacts.filter((c) => selectedContactIds.includes(c.id));
    setSending(true);
    setError('');
    let sentCount = 0;
    let failCount = 0;
    let lastError = '';

    for (let i = 0; i < recipients.length; i += 1) {
      const contact = recipients[i];
      setSendProgress(`Sending ${i + 1} of ${recipients.length} (${contact.name})...`);
      const personalizedMsg = messageText
        .replace(/\{\{name\}\}/gi, contact.name || '')
        .replace(/\{\{business_name\}\}/gi, contact.company_name || '');

      try {
        await apiRequest('/whatsapp-gateway/send', {
          method: 'POST',
          body: JSON.stringify({
            phone: contact.phone,
            message: personalizedMsg,
            contact_id: contact.id,
            image_path: contentType === 'image' ? sendItem.image_path : null,
          }),
        });
        sentCount += 1;
      } catch (err) {
        failCount += 1;
        lastError = err.message || lastError;
        if (err.data?.code === 'WHATSAPP_NOT_CONNECTED') {
          setWaGateway({ status: 'disconnected', phone: '' });
          setQrModalOpen(true);
          break;
        }
      }

      if (i < recipients.length - 1) {
        await new Promise((r) => setTimeout(r, 700));
      }
    }

    setSending(false);
    setSendProgress('');
    if (sentCount > 0) {
      setNotice(
        `WhatsApp message sent to ${sentCount} contact(s)${failCount > 0 ? ` (${failCount} failed: ${lastError})` : ''}!`,
      );
      setSendItem(null);
      loadContacts();
    } else if (failCount > 0) {
      setError(lastError || 'Failed to send WhatsApp messages. Please verify your QR connection and phone numbers.');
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
        <span>Campaigns &amp; Growth</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">WhatsApp Marketing</span>
      </div>

      <div className="page-header">
        <div className="page-header-left">
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              backgroundColor: '#dcfce7',
              border: '1px solid #86efac',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#16a34a',
            }}
          >
            <MessageCircle size={18} />
          </div>
          <div>
            <h1 className="page-title">WhatsApp Marketing</h1>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
              Choose Image, Text, or Video content → Connect WhatsApp QR → Send to up to 10 contacts at once.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-outline"
          style={
            waGateway.status === 'connected'
              ? { borderColor: '#16a34a', color: '#15803d', backgroundColor: '#f0fdf4' }
              : {}
          }
          onClick={() => setQrModalOpen(true)}
        >
          <QrCode size={15} />
          <span>
            {waGateway.status === 'connected'
              ? `WhatsApp Connected (+${waGateway.phone})`
              : 'Connect WhatsApp QR'}
          </span>
        </button>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: 14 }}>{error}</div>}
      {notice && (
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
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={15} />
            <span>{notice}</span>
          </span>
          <button type="button" className="header-icon-btn" onClick={() => setNotice('')}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Step 1: Content Type Selector (Image | Text | Video) */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`btn ${contentType === 'image' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => {
            setContentType('image');
            setSelectedCategoryId('');
          }}
        >
          <ImageIcon size={15} />
          <span>Image Templates</span>
        </button>
        <button
          type="button"
          className={`btn ${contentType === 'text' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => {
            setContentType('text');
            setSelectedCategoryId('');
          }}
        >
          <FileText size={15} />
          <span>Text Templates</span>
        </button>
        <button
          type="button"
          className={`btn ${contentType === 'video' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => {
            setContentType('video');
            setSelectedCategoryId('');
          }}
        >
          <Film size={15} />
          <span>Video Library</span>
        </button>
      </div>

      {/* Step 2: Category Pills + Search */}
      <div className="surface-card">
        <div className="wa-category-bar">
          <div className="wa-category-pills">
            <button
              type="button"
              className={`wa-cat-pill ${selectedCategoryId === '' ? 'active' : ''}`}
              onClick={() => setSelectedCategoryId('')}
            >
              <Sparkles size={14} />
              <span>All Categories</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`wa-cat-pill ${String(selectedCategoryId) === String(cat.id) ? 'active' : ''}`}
                onClick={() => setSelectedCategoryId(String(cat.id))}
              >
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder={`Search ${contentType} content...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ height: 36, paddingLeft: 32, width: 220 }}
            />
          </div>
        </div>

        {/* Step 3: Content Grid */}
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading {contentType} library...
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: 44, textAlign: 'center', color: 'var(--text-muted)' }}>
            No {contentType} content found in this category. Create or upload content under <strong>Marketing Tools</strong> first.
          </div>
        ) : (
          <div
            style={{
              padding: 18,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: 16,
            }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                className="surface-card"
                style={{
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  border: '1px solid var(--border-color)',
                }}
                onClick={() => handleSelectContent(item)}
              >
                {contentType === 'image' && (
                  <img
                    src={item.image_path}
                    alt={item.title}
                    style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', background: '#f8fafc' }}
                  />
                )}
                {contentType === 'video' && (
                  <video
                    src={item.image_path}
                    style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', background: '#000' }}
                    muted
                  />
                )}
                {contentType === 'text' && (
                  <div
                    style={{
                      padding: 14,
                      background: '#f8fafc',
                      minHeight: 115,
                      fontSize: 12.5,
                      color: '#334155',
                      whiteSpace: 'pre-wrap',
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitLineClamp: 5,
                      WebkitBoxOrient: 'vertical',
                    }}
                  >
                    {item.text_body}
                  </div>
                )}

                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {item.category?.name || 'General'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ width: '100%', backgroundColor: '#16a34a', fontSize: 12.5 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectContent(item);
                    }}
                  >
                    <Send size={13} />
                    <span>Send on WhatsApp</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Step 4 Modal: Select up to 10 Saved Contacts & Send */}
      {sendItem && (
        <div className="modal-backdrop" onClick={() => !sending && setSendItem(null)}>
          <div
            className="modal-card"
            style={{ maxWidth: 820, width: '95vw' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={17} color="#16a34a" />
                <h3 style={{ margin: 0, fontSize: 16 }}>
                  Send on WhatsApp — {sendItem.title}
                </h3>
              </div>
              <button type="button" className="header-icon-btn" onClick={() => !sending && setSendItem(null)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleBatchSend}>
              <div
                className="modal-body"
                style={{ display: 'grid', gridTemplateColumns: '0.9fr 1.1fr', gap: 18, alignItems: 'start' }}
              >
                {/* Left: Content Preview + Message */}
                <div>
                  {contentType === 'image' && sendItem.image_path && (
                    <img
                      src={sendItem.image_path}
                      alt={sendItem.title}
                      style={{
                        width: '100%',
                        maxHeight: 190,
                        objectFit: 'contain',
                        borderRadius: 8,
                        border: '1px solid var(--border-color)',
                        background: '#f8fafc',
                        marginBottom: 10,
                      }}
                    />
                  )}
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">WhatsApp Message / Caption *</label>
                    <textarea
                      className="form-input"
                      style={{ height: 150, paddingTop: 10 }}
                      placeholder="Write or customize your WhatsApp message..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Right: Saved Contacts Picker (Max 10) */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>
                      Select Contacts ({selectedContactIds.length} / {MAX_RECIPIENTS})
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '4px 8px', fontSize: 11.5 }}
                        onClick={handleSelectUpToTen}
                      >
                        Select First 10
                      </button>
                      {selectedContactIds.length > 0 && (
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: '4px 8px', fontSize: 11.5 }}
                          onClick={() => setSelectedContactIds([])}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {selectedContactIds.length >= MAX_RECIPIENTS && (
                    <div
                      style={{
                        marginBottom: 8,
                        padding: '6px 10px',
                        borderRadius: 6,
                        background: '#fefce8',
                        border: '1px solid #fde047',
                        color: '#854d0e',
                        fontSize: 11.5,
                      }}
                    >
                      Maximum {MAX_RECIPIENTS} contacts selected per batch.
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Search contacts..."
                      value={contactSearch}
                      onChange={(e) => setContactSearch(e.target.value)}
                      style={{ flex: 1, height: 34 }}
                    />
                    <select
                      className="form-select"
                      value={contactListFilter}
                      onChange={(e) => setContactListFilter(e.target.value)}
                      style={{ width: 150, height: 34 }}
                    >
                      <option value="" disabled>Filter by list</option>
                      {contactLists.map((l) => (
                        <option key={l.id} value={l.id}>{l.name}</option>
                      ))}
                    </select>
                  </div>

                  <div
                    style={{
                      maxHeight: 230,
                      overflowY: 'auto',
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                    }}
                  >
                    {filteredContacts.length === 0 ? (
                      <div style={{ padding: 20, textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
                        No saved contacts found. Add contacts in <strong>Contacts</strong> first.
                      </div>
                    ) : (
                      filteredContacts.map((c) => {
                        const checked = selectedContactIds.includes(c.id);
                        const disabled = !checked && selectedContactIds.length >= MAX_RECIPIENTS;
                        return (
                          <label
                            key={c.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              padding: '8px 12px',
                              borderBottom: '1px solid var(--border-color)',
                              cursor: disabled ? 'not-allowed' : 'pointer',
                              opacity: disabled ? 0.55 : 1,
                              background: checked ? '#f0fdf4' : '#fff',
                              fontSize: 12.5,
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={disabled}
                              onChange={() => toggleContact(c.id)}
                            />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: 600 }}>{c.name}</div>
                              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                                {c.phone}{c.company_name ? ` • ${c.company_name}` : ''}
                              </div>
                            </div>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {sendProgress || `Connected: +${waGateway.phone || '—'}`}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setSendItem(null)}
                    disabled={sending}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ backgroundColor: '#16a34a' }}
                    disabled={sending || selectedContactIds.length === 0}
                  >
                    <Send size={14} />
                    <span>
                      {sending
                        ? 'Sending...'
                        : `Send to ${selectedContactIds.length} Contact(s)`}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <WhatsAppConnectModal
        open={qrModalOpen}
        onClose={() => {
          setQrModalOpen(false);
          setPendingItem(null);
        }}
        onConnected={handleQrConnected}
      />
    </AppLayout>
  );
}
