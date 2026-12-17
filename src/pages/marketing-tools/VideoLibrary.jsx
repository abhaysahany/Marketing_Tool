import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, Download, Film, Home, Search, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import MultiChannelShareModal from '../../components/marketing/MultiChannelShareModal';
import { apiRequest } from '../../services/api';

function toYoutubeEmbed(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export default function VideoLibrary() {
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [shareItem, setShareItem] = useState(null);

  const loadVideos = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ content_type: 'video' });
      if (categoryId) params.set('category_id', categoryId);
      if (search.trim()) params.set('search', search.trim());

      const [vidRes, catRes] = await Promise.all([
        apiRequest(`/mt/contents?${params.toString()}`),
        apiRequest('/mt/categories'),
      ]);
      setVideos(vidRes.contents || []);
      setCategories(catRes.categories || []);
    } finally {
      setLoading(false);
    }
  }, [categoryId, search]);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Digital Marketing</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">Video Library</span>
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
            <Film size={18} />
          </div>
          <h1 className="page-title">Video Library</h1>
        </div>
      </div>

      <div className="surface-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search uploaded videos..."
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
          <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading video library...
          </div>
        ) : videos.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            No videos uploaded yet. Admin can upload promotional videos from <strong>Marketing Tools → Upload Content</strong>.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {videos.map((vid) => {
              const ytEmbed = toYoutubeEmbed(vid.image_path);
              return (
                <div key={vid.id} className="surface-card" style={{ overflow: 'hidden' }}>
                  {ytEmbed ? (
                    <iframe
                      src={ytEmbed}
                      title={vid.title}
                      style={{ width: '100%', aspectRatio: '16 / 9', border: 'none', display: 'block' }}
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={vid.image_path}
                      controls
                      style={{ width: '100%', aspectRatio: '16 / 9', backgroundColor: '#0f172a', display: 'block' }}
                    />
                  )}
                  <div style={{ padding: 12 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{vid.title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      {vid.category?.name || 'Video'}
                      {vid.subcategory ? ` · ${vid.subcategory.name}` : ''}
                    </div>
                    {vid.default_caption && (
                      <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
                        {vid.default_caption}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      {!ytEmbed && (
                        <a
                          href={vid.image_path}
                          download={`${vid.title}.mp4`}
                          className="btn btn-outline"
                          style={{ height: 30, padding: '0 10px', fontSize: 12, textDecoration: 'none' }}
                        >
                          <Download size={13} />
                          <span>Download</span>
                        </a>
                      )}
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                        onClick={() =>
                          setShareItem({
                            ...vid,
                            text_body: vid.default_caption || vid.title,
                            share_endpoint_type: 'video',
                          })
                        }
                      >
                        <Share2 size={13} />
                        <span>Share</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <MultiChannelShareModal item={shareItem} onClose={() => setShareItem(null)} />
    </AppLayout>
  );
}
