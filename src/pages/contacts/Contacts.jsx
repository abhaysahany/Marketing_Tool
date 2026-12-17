import { useCallback, useEffect, useState } from 'react';
import {
  ChevronRight,
  Edit2,
  Home,
  MessageCircle,
  Plus,
  QrCode,
  Search,
  Send,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import WhatsAppConnectModal from '../../components/whatsapp/WhatsAppConnectModal';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import '../StrategyManagement.css';

export default function Contacts() {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [contacts, setContacts] = useState([]);
  const [lists, setLists] = useState([]);
  const [savedTexts, setSavedTexts] = useState([]);
  const [listFilter, setListFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add / Edit Contact Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  // Bulk Import Modal
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkListId, setBulkListId] = useState('');
  const [bulkText, setBulkText] = useState('');

  // Send WhatsApp Modal
  const [waContact, setWaContact] = useState(null);
  const [selectedTextId, setSelectedTextId] = useState('');
  const [waMessage, setWaMessage] = useState('');
  const [waGateway, setWaGateway] = useState({ status: 'disconnected', phone: '' });
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [sendingDirect, setSendingDirect] = useState(false);
  const [waNotice, setWaNotice] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (listFilter) params.set('contact_list_id', listFilter);
      if (search.trim()) params.set('search', search.trim());

      const [cRes, lRes, tRes, gwRes] = await Promise.all([
        apiRequest(`/contacts${params.toString() ? `?${params.toString()}` : ''}`),
        apiRequest('/contacts/lists'),
        apiRequest('/mt/library?content_type=text'),
        apiRequest('/whatsapp-gateway/status').catch(() => ({ status: 'disconnected' })),
      ]);
      setContacts(cRes.contacts || []);
      setLists(lRes.lists || []);
      setSavedTexts(tRes.items || []);
      setWaGateway(gwRes || { status: 'disconnected' });
    } catch (err) {
      setError(err.message || 'Failed to load contacts.');
    } finally {
      setLoading(false);
    }
  }, [listFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAddModal = () => {
    setEditingContact(null);
    setForm({
      contact_list_id: '',
      name: '',
      phone: '',
      email: '',
      company_name: '',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (contact) => {
    setEditingContact(contact);
    setForm({
      contact_list_id: contact.contact_list_id || '',
      name: contact.name || '',
      phone: contact.phone || '',
      email: contact.email || '',
      company_name: contact.company_name || '',
      notes: contact.notes || '',
    });
    setModalOpen(true);
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        contact_list_id: form.contact_list_id || null,
      };
      if (editingContact) {
        await apiRequest(`/contacts/${editingContact.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/contacts', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not save contact.');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed = lines
      .map((line) => {
        const [name, phone, email, company_name] = line.split(',').map((s) => (s || '').trim());
        return { name, phone, email: email || null, company_name: company_name || null };
      })
      .filter((r) => r.name && r.phone);

    if (parsed.length === 0) {
      setError('Please enter at least one valid row: Name, Phone');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await apiRequest('/contacts/bulk', {
        method: 'POST',
        body: JSON.stringify({
          contact_list_id: bulkListId || null,
          contacts: parsed,
        }),
      });
      setBulkOpen(false);
      setBulkText('');
      await loadData();
    } catch (err) {
      setError(err.message || 'Bulk import failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (contact) => {
    if (!window.confirm(`Delete contact "${contact.name}"?`)) return;
    await apiRequest(`/contacts/${contact.id}`, { method: 'DELETE' });
    await loadData();
  };

  const openWhatsappModal = (contact) => {
    setWaContact(contact);
    setSelectedTextId('');
    setWaMessage(`Hello ${contact.name},\nGreetings from ${user?.business_name || 'our team'}!`);
  };

  const applySavedTemplate = (id) => {
    setSelectedTextId(id);
    const tpl = savedTexts.find((t) => String(t.id) === String(id));
    if (!tpl || !waContact) return;
    const personalized = (tpl.text_body || '')
      .replace(/\{\{name\}\}/gi, waContact.name || '')
      .replace(/\{\{business_name\}\}/gi, user?.business_name || waContact.company_name || 'our business')
      .replace(/\{\{phone\}\}/gi, user?.phone || '');
    setWaMessage(personalized);
  };

  const handleSendWhatsappDirect = async (e) => {
    e.preventDefault();
    if (!waContact) return;
    setSendingDirect(true);
    setError('');
    try {
      const res = await apiRequest('/whatsapp-gateway/send', {
        method: 'POST',
        body: JSON.stringify({
          phone: waContact.phone,
          message: waMessage,
          contact_id: waContact.id,
        }),
      });
      setWaNotice(res.message || `WhatsApp message sent directly to ${waContact.phone}!`);
      setWaContact(null);
      await loadData();
    } catch (err) {
      if (err.data?.code === 'WHATSAPP_NOT_CONNECTED') {
        setWaGateway({ status: 'disconnected', phone: '' });
        setQrModalOpen(true);
      } else {
        setError(err.message || 'Direct WhatsApp send failed.');
      }
    } finally {
      setSendingDirect(false);
    }
  };

  const handleOpenWaWeb = async () => {
    if (!waContact) return;
    const cleanPhone = String(waContact.phone || '').replace(/[^\d]/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    try {
      await apiRequest(`/contacts/${waContact.id}/mark-messaged`, { method: 'POST' });
      await loadData();
    } catch {
      // Ignore tracking error
    }
    setWaContact(null);
  };

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Contacts</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">All Contacts</span>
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
            <Users size={18} />
          </div>
          <h1 className="page-title">Marketing Contacts ({contacts.length})</h1>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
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
          <button type="button" className="btn btn-outline" onClick={() => setBulkOpen(true)}>
            <Upload size={15} />
            <span>Bulk Import</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <Plus size={15} />
            <span>Add Contact</span>
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {waNotice && (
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
          <span>{waNotice}</span>
          <button type="button" className="icon-btn" onClick={() => setWaNotice('')}>
            <X size={14} />
          </button>
        </div>
      )}

      <div className="surface-card">
        <div style={{ display: 'flex', gap: 10, padding: '14px 18px', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search name, phone, email, company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 32, width: 260, height: 38 }}
            />
          </div>

          <select
            className="form-select"
            value={listFilter}
            onChange={(e) => setListFilter(e.target.value)}
            style={{ width: 210, height: 38 }}
          >
            <option value="">All Contact Lists</option>
            {lists.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        <div className="strategy-table-wrap">
          {loading ? (
            <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>Loading contacts...</div>
          ) : contacts.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              No contacts saved yet. Click <strong>Add Contact</strong> or <strong>Bulk Import</strong> to get started.
            </div>
          ) : (
            <table className="strategy-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone / WhatsApp</th>
                  <th>Company</th>
                  <th>List</th>
                  <th>Last Messaged</th>
                  {isAdmin && <th>Owner</th>}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      {c.email && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.email}</div>}
                    </td>
                    <td style={{ fontWeight: 500 }}>{c.phone}</td>
                    <td>{c.company_name || '—'}</td>
                    <td>
                      {c.list ? <span className="code-pill">{c.list.name}</span> : '—'}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {c.last_messaged_at ? new Date(c.last_messaged_at).toLocaleDateString() : 'Never'}
                    </td>
                    {isAdmin && <td>{c.user?.name || '—'}</td>}
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ height: 28, padding: '0 10px', fontSize: 12, backgroundColor: '#16a34a' }}
                          onClick={() => openWhatsappModal(c)}
                        >
                          <MessageCircle size={13} />
                          <span>Send WhatsApp</span>
                        </button>
                        <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px' }} onClick={() => openEditModal(c)}>
                          <Edit2 size={13} />
                        </button>
                        <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }} onClick={() => handleDelete(c)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ADD / EDIT CONTACT MODAL */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                {editingContact ? 'Edit Contact' : 'Add New Contact'}
              </h2>
              <button type="button" className="header-icon-btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveContact}>
              <div className="modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input className="form-input" placeholder="e.g. Rahul Sharma" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mobile / WhatsApp *</label>
                    <input className="form-input" placeholder="e.g. +91 98765 43210" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-input" placeholder="e.g. rahul@company.com" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company / Business</label>
                    <input className="form-input" placeholder="e.g. Sharma Electronics" value={form.company_name || ''} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Assign to Contact List</label>
                  <select className="form-select" value={form.contact_list_id || ''} onChange={(e) => setForm({ ...form, contact_list_id: e.target.value })}>
                    <option value="">Select contact list (optional)</option>
                    {lists.map((l) => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Notes</label>
                  <input className="form-input" placeholder="Optional customer notes" value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Contact'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BULK IMPORT MODAL */}
      {bulkOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Bulk Import Contacts (CSV / Paste)</h2>
              <button type="button" className="header-icon-btn" onClick={() => setBulkOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleBulkImport}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Target Contact List (Optional)</label>
                  <select className="form-select" value={bulkListId} onChange={(e) => setBulkListId(e.target.value)}>
                    <option value="">Select target list (optional)</option>
                    {lists.map((l) => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Paste Contacts (Name, Phone, Email, Company — one per line) *</label>
                  <textarea
                    className="form-input"
                    style={{ height: 150, paddingTop: 10, fontFamily: 'monospace', fontSize: 12.5 }}
                    placeholder={"Rahul Sharma, +919876543210, rahul@test.com, Sharma Traders\nPriya Verma, +919988776655, priya@test.com, Verma Studio"}
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setBulkOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Importing...' : 'Import Contacts'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SEND WHATSAPP MODAL */}
      {waContact && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                Send WhatsApp to {waContact.name} ({waContact.phone})
              </h2>
              <button type="button" className="header-icon-btn" onClick={() => setWaContact(null)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSendWhatsappDirect}>
              <div className="modal-body">
                {waGateway.status !== 'connected' && (
                  <div
                    style={{
                      marginBottom: 12,
                      padding: '10px 12px',
                      borderRadius: 8,
                      background: '#fefce8',
                      border: '1px solid #fde047',
                      fontSize: 12.5,
                      color: '#854d0e',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <span>Connect your WhatsApp via QR code to send directly from this website.</span>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ padding: '5px 10px', fontSize: 12, backgroundColor: '#16a34a', flexShrink: 0 }}
                      onClick={() => setQrModalOpen(true)}
                    >
                      <QrCode size={13} />
                      <span>Scan QR</span>
                    </button>
                  </div>
                )}
                {savedTexts.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Load from Text Library (Auto-personalizes)</label>
                    <select className="form-select" value={selectedTextId} onChange={(e) => applySavedTemplate(e.target.value)}>
                      <option value="" disabled>Select a saved message from Text Library</option>
                      {savedTexts.map((t) => (
                        <option key={t.id} value={t.id}>{t.title}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">WhatsApp Message *</label>
                  <textarea
                    className="form-input"
                    style={{ height: 150, paddingTop: 10 }}
                    placeholder="Write your personalized WhatsApp message..."
                    value={waMessage}
                    onChange={(e) => setWaMessage(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={handleOpenWaWeb}>
                  <span>Open wa.me (Fallback)</span>
                </button>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setWaContact(null)}>Cancel</button>
                  {waGateway.status === 'connected' ? (
                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ backgroundColor: '#16a34a' }}
                      disabled={sendingDirect}
                    >
                      <Send size={14} />
                      <span>{sendingDirect ? 'Sending...' : 'Send Directly Now'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ backgroundColor: '#16a34a' }}
                      onClick={() => setQrModalOpen(true)}
                    >
                      <QrCode size={14} />
                      <span>Connect QR &amp; Send</span>
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <WhatsAppConnectModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        onConnected={(info) => setWaGateway(info || { status: 'disconnected', phone: '' })}
      />
    </AppLayout>
  );
}
