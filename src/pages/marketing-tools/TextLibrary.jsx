import { useCallback, useEffect, useState } from 'react';
import { Check, ChevronRight, Copy, FileText, Home, Search, Share2, Trash2, Wand2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import MultiChannelShareModal from '../../components/marketing/MultiChannelShareModal';
import { apiRequest } from '../../services/api';

export default function TextLibrary() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shareItem, setShareItem] = useState(null);

  const loadLibrary = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ content_type: 'text' });
      if (categoryId) params.set('category_id', categoryId);
      if (search.trim()) params.set('search', search.trim());

      const [libRes, catRes] = await Promise.all([
        apiRequest(`/mt/library?${params.toString()}`),
        apiRequest('/mt/categories'),
      ]);
      setItems(libRes.items || []);
      setCategories(catRes.categories || []);
    } finally {
      setLoading(false);
    }
  }, [categoryId, search]);

  useEffect(() => {
    loadLibrary();
  }, [loadLibrary]);

  const handleCopy = (item) => {
    navigator.clipboard?.writeText(item.text_body || '');
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}" from your Text Library?`)) return;
    await apiRequest(`/mt/library/${item.id}`, { method: 'DELETE' });
    await loadLibrary();
  };

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Content Library</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">Text Library</span>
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
            <FileText size={18} />
          </div>
          <h1 className="page-title">Text Library (Saved Texts)</h1>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/marketing-tools/generate')}
        >
          <Wand2 size={15} />
          <span>Generate / Modify Text</span>
        </button>
      </div>

      <div className="surface-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search saved text templates..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 32, width: 250 }}
            />
          </div>

          <select
            className="form-select"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            style={{ width: 210 }}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>Loading saved texts...</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            No saved texts yet. Open <strong>Generate Content</strong> to edit and save one!
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
            {items.map((item) => (
              <div key={item.id} className="surface-card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{item.title}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ height: 28, padding: '0 8px', fontSize: 12 }}
                      onClick={() => handleCopy(item)}
                    >
                      {copiedId === item.id ? <Check size={13} color="var(--success)" /> : <Copy size={13} />}
                      <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ height: 28, padding: '0 8px', fontSize: 12 }}
                      onClick={() => setShareItem(item)}
                      title="Share to WhatsApp, Facebook, Telegram, LinkedIn"
                    >
                      <Share2 size={13} />
                      <span>Share</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ height: 28, padding: '0 6px', color: 'var(--danger)' }}
                      onClick={() => handleDelete(item)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--primary)', fontWeight: 500, marginBottom: 8 }}>
                  {item.category?.name || 'Custom'}
                </div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                  {item.text_body}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <MultiChannelShareModal item={shareItem} onClose={() => setShareItem(null)} />
    </AppLayout>
  );
}
