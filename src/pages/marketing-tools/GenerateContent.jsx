import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Copy,
  FileText,
  Home,
  Save,
  Search,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdvancedImageEditor from '../../components/editor/AdvancedImageEditor';
import AppLayout from '../../components/layout/AppLayout';
import { apiRequest } from '../../services/api';
import '../WhatsappMarketing.css';
import './GenerateContent.css';

export default function GenerateContent({ modeFilter = '' }) {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [contents, setContents] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState('');
  const [contentTypeFilter, setContentTypeFilter] = useState(modeFilter);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Active editor item (null = browse mode)
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);

  // Text editor state
  const [savedTitle, setSavedTitle] = useState('');
  const [editedTextBody, setEditedTextBody] = useState('');

  useEffect(() => {
    setContentTypeFilter(modeFilter);
    setEditingItem(null);
  }, [modeFilter]);

  const loadBrowseData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategoryId) params.set('category_id', selectedCategoryId);
      if (selectedSubcategoryId) params.set('subcategory_id', selectedSubcategoryId);
      if (contentTypeFilter) params.set('content_type', contentTypeFilter);
      if (search.trim()) params.set('search', search.trim());

      const [catRes, conRes] = await Promise.all([
        apiRequest('/mt/categories'),
        apiRequest(`/mt/contents${params.toString() ? `?${params.toString()}` : ''}`),
      ]);
      setCategories(catRes.categories || []);
      setContents(conRes.contents || []);
    } catch (err) {
      setError(err.message || 'Failed to load content templates.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategoryId, selectedSubcategoryId, contentTypeFilter, search]);

  useEffect(() => {
    loadBrowseData();
  }, [loadBrowseData]);

  const activeCategory = categories.find((c) => String(c.id) === String(selectedCategoryId));
  const visibleSubcategories = activeCategory?.subcategories || [];

  const openEditor = (item) => {
    setEditingItem(item);
    setNotice('');
    setError('');
    setSavedTitle(`${item.title} (Custom)`);
    if (item.content_type === 'text') {
      setEditedTextBody(item.text_body || '');
    }
  };

  const handleSaveImageDesign = async (title, dataUrl) => {
    if (!editingItem) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await apiRequest('/mt/library', {
        method: 'POST',
        body: JSON.stringify({
          source_content_id: editingItem.id,
          category_id: editingItem.category_id,
          subcategory_id: editingItem.subcategory_id,
          content_type: 'image',
          title,
          image_data: dataUrl,
        }),
      });
      setNotice('Saved! Your edited image is now in your Template Library.');
    } catch (err) {
      setError(err.message || 'Could not save image.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveText = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await apiRequest('/mt/library', {
        method: 'POST',
        body: JSON.stringify({
          source_content_id: editingItem.id,
          category_id: editingItem.category_id,
          subcategory_id: editingItem.subcategory_id,
          content_type: 'text',
          title: savedTitle.trim() || editingItem.title,
          text_body: editedTextBody,
        }),
      });
      setNotice('Saved! Your modified text is now in your Text Library.');
    } catch (err) {
      setError(err.message || 'Could not save text.');
    } finally {
      setSaving(false);
    }
  };

  if (editingItem) {
    if (editingItem.content_type === 'image') {
      return (
        <AppLayout fullBleed>
          {error && (
            <div className="alert-error" style={{ margin: '8px 16px 0' }}>
              {error}
            </div>
          )}
          {notice && (
            <div
              className="alert-success"
              style={{
                margin: '8px 16px 0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>{notice}</span>
              <button
                type="button"
                className="btn btn-outline"
                style={{ height: 28, fontSize: 12 }}
                onClick={() => navigate('/library/templates')}
              >
                Open Template Library
              </button>
            </div>
          )}
          <AdvancedImageEditor
            initialTemplate={editingItem}
            templates={contents}
            onBack={() => setEditingItem(null)}
            onSaveToLibrary={handleSaveImageDesign}
            saving={saving}
          />
        </AppLayout>
      );
    }

    return (
      <AppLayout>
        <div className="breadcrumb-trail">
          <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
            <Home size={12} />
            <span>Home</span>
          </button>
          <ChevronRight size={12} />
          <button type="button" className="breadcrumb-link" onClick={() => setEditingItem(null)}>
            <span>Generate Content</span>
          </button>
          <ChevronRight size={12} />
          <span className="breadcrumb-current">Text Editor</span>
        </div>

        {error && <div className="alert-error">{error}</div>}
        {notice && (
          <div className="alert-success" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{notice}</span>
            <button
              type="button"
              className="btn btn-outline"
              style={{ height: 30, fontSize: 12 }}
              onClick={() => navigate('/library/texts')}
            >
              Open Library
            </button>
          </div>
        )}

        <form onSubmit={handleSaveText} className="surface-card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setEditingItem(null)}>
                <ArrowLeft size={15} />
                <span>Back to Templates</span>
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => navigator.clipboard?.writeText(editedTextBody)}>
                  <Copy size={14} />
                  <span>Copy Text</span>
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={14} />
                  <span>{saving ? 'Saving...' : 'Save to Text Library'}</span>
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div>
                <div className="form-group">
                  <label className="form-label">Saved Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter title for your modified text"
                    value={savedTitle}
                    onChange={(e) => setSavedTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Edit Text Content *</label>
                  <textarea
                    className="form-input"
                    style={{ height: 220, paddingTop: 10 }}
                    placeholder="Customize the message text..."
                    value={editedTextBody}
                    onChange={(e) => setEditedTextBody(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div style={{ background: 'var(--bg-canvas)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 18 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 10 }}>
                  LIVE TEXT PREVIEW
                </div>
                <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: 8, padding: 16, whiteSpace: 'pre-wrap', minHeight: 220, lineHeight: 1.6 }}>
                  {editedTextBody || 'Your modified text preview will appear here...'}
                </div>
              </div>
            </div>
          </form>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Marketing Tools</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">
          {modeFilter === 'image' ? 'Image Content' : modeFilter === 'text' ? 'Text Content' : 'Generate Content'}
        </span>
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
            <Wand2 size={18} />
          </div>
          <h1 className="page-title">
            {modeFilter === 'image'
              ? 'Image Content Generation'
              : modeFilter === 'text'
              ? 'Text Content Generation'
              : 'Generate Content'}
          </h1>
        </div>

        {!modeFilter && (
          <select
            className="form-select"
            value={contentTypeFilter}
            onChange={(e) => setContentTypeFilter(e.target.value)}
            style={{ width: 175, height: 36 }}
          >
            <option value="">All Content Types</option>
            <option value="image">Image Templates</option>
            <option value="text">Text Content</option>
          </select>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="surface-card">
        <div className="wa-category-bar">
          <div className="wa-category-pills">
            <button
              type="button"
              className={`wa-cat-pill ${selectedCategoryId === '' ? 'active' : ''}`}
              onClick={() => {
                setSelectedCategoryId('');
                setSelectedSubcategoryId('');
              }}
            >
              <Sparkles size={14} />
              <span>All</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`wa-cat-pill ${String(selectedCategoryId) === String(cat.id) ? 'active' : ''}`}
                onClick={() => {
                  setSelectedCategoryId(String(cat.id));
                  setSelectedSubcategoryId('');
                }}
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
              placeholder="Search templates or text..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ height: 36, paddingLeft: 32, width: 220 }}
            />
          </div>
        </div>

        {visibleSubcategories.length > 0 && (
          <div className="wa-subcat-strip">
            <button
              type="button"
              className={`wa-sub-chip ${selectedSubcategoryId === '' ? 'active' : ''}`}
              onClick={() => setSelectedSubcategoryId('')}
            >
              All
            </button>
            {visibleSubcategories.map((sub) => (
              <button
                key={sub.id}
                type="button"
                className={`wa-sub-chip ${String(selectedSubcategoryId) === String(sub.id) ? 'active' : ''}`}
                onClick={() => setSelectedSubcategoryId(String(sub.id))}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading uploaded content...
          </div>
        ) : contents.length === 0 ? (
          <div style={{ padding: 44, textAlign: 'center', color: 'var(--text-muted)' }}>
            No content uploaded in this category yet.
          </div>
        ) : (
          <div className="wa-grid">
            {contents.map((item) =>
              item.content_type === 'image' ? (
                <div
                  key={item.id}
                  className="wa-card"
                  onClick={() => openEditor(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openEditor(item)}
                >
                  <div className="wa-card-img-wrap">
                    <img src={item.image_path} alt={item.title} className="wa-card-img" />
                    <span className="wa-card-cta">
                      <span>Edit</span>
                      <ArrowRight size={13} />
                    </span>
                  </div>
                  <div className="wa-card-meta">
                    <div style={{ minWidth: 0 }}>
                      <div className="wa-card-title">{item.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        Image · {item.category?.name}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  key={item.id}
                  className="wa-card"
                  style={{ padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                  onClick={() => openEditor(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openEditor(item)}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span className="status-pill status-active">Text</span>
                      <FileText size={15} color="var(--primary)" />
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 6 }}>{item.title}</div>
                    <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {item.text_body}
                    </p>
                  </div>
                  <div style={{ marginTop: 12, fontSize: 12, fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>Edit in Studio</span>
                    <ArrowRight size={13} />
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
