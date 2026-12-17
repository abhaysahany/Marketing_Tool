import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  ChevronRight,
  Download,
  Heart,
  Home,
  MessageCircle,
  Percent,
  Plus,
  Search,
  Settings2,
  Share2,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest, getStoredToken } from '../services/api';
import './WhatsappMarketing.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

function CategoryIcon({ icon }) {
  switch (icon) {
    case 'heart':
      return <Heart size={14} />;
    case 'trending-up':
      return <TrendingUp size={14} />;
    case 'briefcase':
      return <Briefcase size={14} />;
    case 'percent':
      return <Percent size={14} />;
    default:
      return <Sparkles size={14} />;
  }
}

export default function WhatsappMarketing() {
  const navigate = useNavigate();
  const { isAdmin, user } = useAuth();

  const [categories, setCategories] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Customize & Share Modal
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [customForm, setCustomForm] = useState({
    business_name: '',
    contact_person: '',
    mobile_number: '',
    additional_text: '',
    logo_data_url: '',
  });
  const [modalError, setModalError] = useState('');
  const [downloading, setDownloading] = useState(false);

  // Admin Manager Modal
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminTab, setAdminTab] = useState('template'); // category | subcategory | template
  const [catForm, setCatForm] = useState({ name: '', icon: '' });
  const [subForm, setSubForm] = useState({ category_id: '', name: '' });
  const [tplForm, setTplForm] = useState({
    category_id: '',
    subcategory_id: '',
    title: '',
    default_additional_text: '',
    imageFile: null,
  });
  const [adminSaving, setAdminSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategoryId) params.set('category_id', selectedCategoryId);
      if (selectedSubcategoryId) params.set('subcategory_id', selectedSubcategoryId);
      if (search.trim()) params.set('search', search.trim());

      const [catRes, tplRes] = await Promise.all([
        apiRequest('/whatsapp/categories'),
        apiRequest(`/whatsapp/templates${params.toString() ? `?${params.toString()}` : ''}`),
      ]);
      setCategories(catRes.categories || []);
      setTemplates(tplRes.templates || []);
    } catch (err) {
      setError(err.message || 'Failed to load WhatsApp templates.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategoryId, selectedSubcategoryId, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeCategory = categories.find((c) => String(c.id) === String(selectedCategoryId));
  const visibleSubcategories = activeCategory?.subcategories || [];

  const openCustomizeModal = (tpl) => {
    setActiveTemplate(tpl);
    setModalError('');
    setCustomForm({
      business_name: user?.business_name || '',
      contact_person: user?.name || '',
      mobile_number: user?.phone || '',
      additional_text: tpl.default_additional_text || '',
      logo_data_url: '',
    });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomForm((prev) => ({ ...prev, logo_data_url: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const validateShareForm = () => {
    if (!customForm.contact_person.trim() || !customForm.mobile_number.trim()) {
      setModalError('Contact person and mobile number are required.');
      return false;
    }
    setModalError('');
    return true;
  };

  const loadImage = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  const handleDownloadImage = async () => {
    if (!validateShareForm() || !activeTemplate) return;
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      const width = 800;
      const hasTop = Boolean(customForm.logo_data_url || customForm.business_name.trim());
      const hasBanner = Boolean(customForm.additional_text.trim());
      const topH = hasTop ? 74 : 0;
      const imgH = 800;
      const bannerH = hasBanner ? 56 : 0;
      const footerH = 62;
      canvas.width = width;
      canvas.height = topH + imgH + bannerH + footerH;

      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Top bar (optional logo + optional business name)
      if (hasTop) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, topH);
        if (customForm.logo_data_url) {
          const logoImg = await loadImage(customForm.logo_data_url);
          const ratio = Math.min(120 / logoImg.width, 46 / logoImg.height);
          ctx.drawImage(logoImg, 24, (topH - logoImg.height * ratio) / 2, logoImg.width * ratio, logoImg.height * ratio);
        }
        if (customForm.business_name.trim()) {
          ctx.fillStyle = '#111827';
          ctx.font = 'bold 24px Inter, Arial, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(customForm.business_name.trim(), width - 24, 46);
        }
      }

      // Main template image
      const mainImg = await loadImage(activeTemplate.image_path);
      ctx.drawImage(mainImg, 0, topH, width, imgH);

      // Additional text banner
      if (hasBanner) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, topH + imgH, width, bannerH);
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 22px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(customForm.additional_text.trim(), width / 2, topH + imgH + 36);
      }

      // Bottom contact footer (required contact person & mobile number)
      const fy = topH + imgH + bannerH;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, fy, width, footerH);
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 20px Inter, Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Contact: ${customForm.contact_person.trim()}`, 24, fy + 38);
      ctx.textAlign = 'right';
      ctx.fillText(`Mob: ${customForm.mobile_number.trim()}`, width - 24, fy + 38);

      const link = document.createElement('a');
      link.download = `${activeTemplate.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      setModalError('Could not render image for download. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleShareWhatsapp = () => {
    if (!validateShareForm() || !activeTemplate) return;
    const lines = [
      customForm.business_name.trim() ? `*${customForm.business_name.trim()}*` : null,
      customForm.additional_text.trim() || activeTemplate.title,
      `Contact: ${customForm.contact_person.trim()}`,
      `Phone: ${customForm.mobile_number.trim()}`,
    ].filter(Boolean);

    const waUrl = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  // Admin Handlers
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setAdminSaving(true);
    setError('');
    try {
      await apiRequest('/whatsapp/categories', {
        method: 'POST',
        body: JSON.stringify(catForm),
      });
      setCatForm({ name: '', icon: '' });
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setAdminSaving(false);
    }
  };

  const handleCreateSubcategory = async (e) => {
    e.preventDefault();
    setAdminSaving(true);
    setError('');
    try {
      await apiRequest('/whatsapp/subcategories', {
        method: 'POST',
        body: JSON.stringify(subForm),
      });
      setSubForm({ category_id: '', name: '' });
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setAdminSaving(false);
    }
  };

  const handleUploadTemplate = async (e) => {
    e.preventDefault();
    if (!tplForm.imageFile) {
      setError('Please select a template image file to upload.');
      return;
    }
    setAdminSaving(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('category_id', tplForm.category_id);
      if (tplForm.subcategory_id) formData.append('subcategory_id', tplForm.subcategory_id);
      formData.append('title', tplForm.title);
      if (tplForm.default_additional_text) {
        formData.append('default_additional_text', tplForm.default_additional_text);
      }
      formData.append('image', tplForm.imageFile);

      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/whatsapp/templates`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Template upload failed.');
      }

      setTplForm({ category_id: '', subcategory_id: '', title: '', default_additional_text: '', imageFile: null });
      await loadData();
      setAdminModalOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setAdminSaving(false);
    }
  };

  const handleDeleteTemplate = async (e, tpl) => {
    e.stopPropagation();
    if (!window.confirm(`Delete template "${tpl.title}"?`)) return;
    try {
      await apiRequest(`/whatsapp/templates/${tpl.id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const adminModalSubcategories =
    categories.find((c) => String(c.id) === String(tplForm.category_id))?.subcategories || [];

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Marketing Campaigns</span>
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
              backgroundColor: '#ecfdf5',
              border: '1px solid #a7f3d0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#059669',
            }}
          >
            <MessageCircle size={18} />
          </div>
          <div>
            <h1 className="page-title">WhatsApp Marketing</h1>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setAdminModalOpen(true)}
          >
            <Settings2 size={15} />
            <span>Manage Categories &amp; Templates</span>
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="surface-card">
        {/* Category Pills + Search */}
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
              <span>All Templates</span>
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
                <CategoryIcon icon={cat.icon} />
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search templates..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ height: 36, paddingLeft: 32, width: 220 }}
            />
          </div>
        </div>

        {/* Sub-category Chips */}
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

        {/* Templates Grid */}
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading templates...
          </div>
        ) : templates.length === 0 ? (
          <div style={{ padding: 44, textAlign: 'center', color: 'var(--text-muted)' }}>
            No templates found in this category.
          </div>
        ) : (
          <div className="wa-grid">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="wa-card"
                onClick={() => openCustomizeModal(tpl)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openCustomizeModal(tpl)}
              >
                <div className="wa-card-img-wrap">
                  <img src={tpl.image_path} alt={tpl.title} className="wa-card-img" />
                  <span className="wa-card-cta">
                    <span>Customize</span>
                    <ArrowRight size={13} />
                  </span>
                </div>
                <div className="wa-card-meta">
                  <div style={{ minWidth: 0 }}>
                    <div className="wa-card-title">{tpl.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {tpl.category?.name}
                      {tpl.subcategory ? ` · ${tpl.subcategory.name}` : ''}
                    </div>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ height: 26, padding: '0 6px', color: 'var(--danger)' }}
                      onClick={(e) => handleDeleteTemplate(e, tpl)}
                      title="Delete Template"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CUSTOMIZE, DOWNLOAD & SHARE MODAL */}
      {activeTemplate && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: 820 }}>
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                Customize &amp; Share Template
              </h2>
              <button
                type="button"
                className="header-icon-btn"
                onClick={() => setActiveTemplate(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              {modalError && <div className="alert-error">{modalError}</div>}

              <div className="wa-modal-split">
                {/* Left Form */}
                <div>
                  <div className="form-group">
                    <label className="form-label">Company Logo (Optional)</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-input"
                      style={{ paddingTop: 7 }}
                      placeholder="Upload company logo"
                      onChange={handleLogoUpload}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Business Name (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter business name (optional)"
                      value={customForm.business_name}
                      onChange={(e) =>
                        setCustomForm({ ...customForm, business_name: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Contact Person *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter contact person name"
                      value={customForm.contact_person}
                      onChange={(e) =>
                        setCustomForm({ ...customForm, contact_person: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Mobile Number *</label>
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="e.g. +91 84399 92660"
                      value={customForm.mobile_number}
                      onChange={(e) =>
                        setCustomForm({ ...customForm, mobile_number: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Additional Text (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Flat 20% discount on Sundays"
                      value={customForm.additional_text}
                      onChange={(e) =>
                        setCustomForm({ ...customForm, additional_text: e.target.value })
                      }
                    />
                  </div>
                </div>

                {/* Right Live Branded Poster Preview */}
                <div>
                  <div className="wa-poster-preview">
                    {(customForm.logo_data_url || customForm.business_name.trim()) && (
                      <div className="wa-poster-topbar">
                        {customForm.logo_data_url ? (
                          <img
                            src={customForm.logo_data_url}
                            alt="Logo"
                            className="wa-poster-logo"
                          />
                        ) : (
                          <span />
                        )}
                        {customForm.business_name.trim() && (
                          <span className="wa-poster-biz">{customForm.business_name}</span>
                        )}
                      </div>
                    )}

                    <img
                      src={activeTemplate.image_path}
                      alt={activeTemplate.title}
                      style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block' }}
                    />

                    {customForm.additional_text.trim() && (
                      <div className="wa-poster-banner">{customForm.additional_text}</div>
                    )}

                    <div className="wa-poster-footer">
                      <span>{customForm.contact_person || 'Contact Person'}</span>
                      <span>{customForm.mobile_number || 'Mobile Number'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleDownloadImage}
                disabled={downloading}
              >
                <Download size={15} />
                <span>{downloading ? 'Preparing PNG...' : 'Download Image'}</span>
              </button>

              <button
                type="button"
                className="btn btn-primary"
                style={{ backgroundColor: '#16a34a' }}
                onClick={handleShareWhatsapp}
              >
                <Share2 size={15} />
                <span>Share on WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN MANAGER MODAL (Categories, Subcategories, Template Upload) */}
      {adminModalOpen && isAdmin && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: 620 }}>
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                Admin: Manage WhatsApp Templates
              </h2>
              <button
                type="button"
                className="header-icon-btn"
                onClick={() => setAdminModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="strategy-tabs-bar" style={{ padding: '0 20px' }}>
              <div className="strategy-tabs">
                <button
                  type="button"
                  className={`strategy-tab-btn ${adminTab === 'template' ? 'active' : ''}`}
                  onClick={() => setAdminTab('template')}
                >
                  Upload Template
                </button>
                <button
                  type="button"
                  className={`strategy-tab-btn ${adminTab === 'category' ? 'active' : ''}`}
                  onClick={() => setAdminTab('category')}
                >
                  Categories
                </button>
                <button
                  type="button"
                  className={`strategy-tab-btn ${adminTab === 'subcategory' ? 'active' : ''}`}
                  onClick={() => setAdminTab('subcategory')}
                >
                  Sub-Categories
                </button>
              </div>
            </div>

            <div className="modal-body">
              {adminTab === 'template' && (
                <form onSubmit={handleUploadTemplate}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">Category *</label>
                      <select
                        className="form-select"
                        value={tplForm.category_id}
                        onChange={(e) =>
                          setTplForm({ ...tplForm, category_id: e.target.value, subcategory_id: '' })
                        }
                        required
                      >
                        <option value="" disabled>
                          Select category
                        </option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Sub-Category</label>
                      <select
                        className="form-select"
                        value={tplForm.subcategory_id}
                        onChange={(e) => setTplForm({ ...tplForm, subcategory_id: e.target.value })}
                      >
                        <option value="">Select sub-category (optional)</option>
                        {adminModalSubcategories.map((sc) => (
                          <option key={sc.id} value={sc.id}>
                            {sc.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Template Title *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Weekend Mega Sale 20% Off"
                      value={tplForm.title}
                      onChange={(e) => setTplForm({ ...tplForm, title: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Default Additional Text</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Flat 20% discount on Sundays"
                      value={tplForm.default_additional_text}
                      onChange={(e) =>
                        setTplForm({ ...tplForm, default_additional_text: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Template Image *</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-input"
                      style={{ paddingTop: 7 }}
                      placeholder="Choose template image"
                      onChange={(e) =>
                        setTplForm({ ...tplForm, imageFile: e.target.files?.[0] || null })
                      }
                      required
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn btn-primary" disabled={adminSaving}>
                      <Upload size={15} />
                      <span>{adminSaving ? 'Uploading...' : 'Upload Template'}</span>
                    </button>
                  </div>
                </form>
              )}

              {adminTab === 'category' && (
                <form onSubmit={handleCreateCategory}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">Category Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Festivals, Offers"
                        value={catForm.name}
                        onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Icon</label>
                      <select
                        className="form-select"
                        value={catForm.icon}
                        onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
                      >
                        <option value="" disabled>
                          Select icon
                        </option>
                        <option value="heart">Heart (Greetings)</option>
                        <option value="trending-up">Trending</option>
                        <option value="briefcase">Briefcase (Business)</option>
                        <option value="percent">Percent (Offers)</option>
                        <option value="sparkles">Sparkles</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={adminSaving}>
                    <Plus size={15} />
                    <span>Add Category</span>
                  </button>
                </form>
              )}

              {adminTab === 'subcategory' && (
                <form onSubmit={handleCreateSubcategory}>
                  <div className="form-group">
                    <label className="form-label">Parent Category *</label>
                    <select
                      className="form-select"
                      value={subForm.category_id}
                      onChange={(e) => setSubForm({ ...subForm, category_id: e.target.value })}
                      required
                    >
                      <option value="" disabled>
                        Select parent category
                      </option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sub-Category Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Weekend Offers"
                      value={subForm.name}
                      onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={adminSaving}>
                    <Plus size={15} />
                    <span>Add Sub-Category</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
