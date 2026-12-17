import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bold,
  Circle as CircleIcon,
  Copy,
  Download,
  Eye,
  EyeOff,
  FlipHorizontal,
  FlipVertical,
  Frame,
  Image as ImageIcon,
  Italic,
  Layers,
  LayoutGrid,
  Lock,
  Minus,
  Redo2,
  RotateCcw,
  Save,
  Settings,
  Share2,
  Square,
  Trash2,
  Triangle as TriangleIcon,
  Type,
  Underline,
  Undo2,
  Unlock,
  Upload,
  Wrench,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  Canvas,
  Circle,
  FabricImage,
  IText,
  Line,
  Rect,
  Triangle,
  cache,
  filters,
} from 'fabric';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import { FONT_GROUPS } from './fontOptions';

const CANVAS_PRESETS = [
  { label: '540 × 540 (1:1)', width: 540, height: 540 },
  { label: '540 × 675 (4:5)', width: 540, height: 675 },
  { label: '680 × 380 (Banner)', width: 680, height: 380 },
];

export default function AdvancedImageEditor({
  initialTemplate,
  templates = [],
  onBack,
  onSaveToLibrary,
  saving = false,
}) {
  const { user } = useAuth();
  const canvasElRef = useRef(null);
  const fabricRef = useRef(null);
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);
  const isRestoringRef = useRef(false);

  const [railTab, setRailTab] = useState('templates');
  const [savedTitle, setSavedTitle] = useState(`${initialTemplate?.title || 'New Design'} (Custom)`);
  const [canvasSize, setCanvasSize] = useState(CANVAS_PRESETS[0]);
  const [zoom, setZoom] = useState(1);
  const [bgColor, setBgColor] = useState('#ffffff');

  const [selectedObj, setSelectedObj] = useState(null);
  const [layers, setLayers] = useState([]);
  const [objColor, setObjColor] = useState('#111827');
  const [objOpacity, setObjOpacity] = useState(1);
  const [fontSize, setFontSize] = useState(28);
  const [fontFamily, setFontFamily] = useState('Inter');

  const [libraryItems, setLibraryItems] = useState([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const [bizName, setBizName] = useState(user?.business_name || '');
  const [contactPerson, setContactPerson] = useState(user?.name || '');
  const [mobileNum, setMobileNum] = useState(user?.phone || '');

  const syncLayers = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const objs = canvas.getObjects().filter((o) => !o.customFrame);
    setLayers([...objs].reverse());
  }, []);

  const pushHistory = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas || isRestoringRef.current) return;
    const json = JSON.stringify(canvas.toJSON());
    const sliced = historyRef.current.slice(0, historyIndexRef.current + 1);
    sliced.push(json);
    if (sliced.length > 30) sliced.shift();
    historyRef.current = sliced;
    historyIndexRef.current = sliced.length - 1;
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
    syncLayers();
  }, [syncLayers]);

  const loadTemplateOntoCanvas = useCallback(
    async (tpl) => {
      const canvas = fabricRef.current;
      if (!canvas || !tpl?.image_path) return;

      try {
        const img = await FabricImage.fromURL(tpl.image_path, { crossOrigin: 'anonymous' });
        const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
        img.set({
          left: canvas.width / 2,
          top: canvas.height / 2,
          originX: 'center',
          originY: 'center',
          scaleX: scale,
          scaleY: scale,
        });
        canvas.add(img);
        canvas.sendObjectToBack(img);
        canvas.setActiveObject(img);
        canvas.renderAll();
        pushHistory();
      } catch {
        // Ignore image load error
      }
    },
    [pushHistory]
  );

  useEffect(() => {
    const canvas = new Canvas(canvasElRef.current, {
      width: canvasSize.width,
      height: canvasSize.height,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true,
    });
    fabricRef.current = canvas;

    const syncSelection = () => {
      const active = canvas.getActiveObject() || null;
      setSelectedObj(active);
      if (active) {
        setObjOpacity(active.opacity ?? 1);
        if (typeof active.fill === 'string') setObjColor(active.fill);
        if (active.type === 'i-text') {
          setFontSize(active.fontSize || 28);
          setFontFamily(active.fontFamily || 'Inter');
        }
      }
      syncLayers();
    };

    canvas.on('selection:created', syncSelection);
    canvas.on('selection:updated', syncSelection);
    canvas.on('selection:cleared', () => {
      setSelectedObj(null);
      syncLayers();
    });
    canvas.on('object:modified', pushHistory);
    canvas.on('object:added', () => {
      if (!isRestoringRef.current) pushHistory();
    });
    canvas.on('object:removed', () => {
      if (!isRestoringRef.current) pushHistory();
    });

    if (initialTemplate) {
      loadTemplateOntoCanvas(initialTemplate);
    } else {
      pushHistory();
    }

    return () => {
      canvas.dispose();
      fabricRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard shortcuts (Delete, Ctrl+Z, Ctrl+Y, Ctrl+D)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      const canvas = fabricRef.current;
      const active = canvas?.getActiveObject();
      if (active?.isEditing) return;

      if ((e.key === 'Delete' || e.key === 'Backspace') && active) {
        e.preventDefault();
        canvas.remove(active);
        canvas.discardActiveObject();
        canvas.renderAll();
        setSelectedObj(null);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && active) {
        e.preventDefault();
        handleDuplicate();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  useEffect(() => {
    apiRequest('/mt/library?content_type=image')
      .then((res) => setLibraryItems(res.items || []))
      .catch(() => {});
  }, []);

  const handleUndo = async () => {
    const canvas = fabricRef.current;
    if (!canvas || historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    isRestoringRef.current = true;
    await canvas.loadFromJSON(JSON.parse(historyRef.current[historyIndexRef.current]));
    canvas.renderAll();
    isRestoringRef.current = false;
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    syncLayers();
  };

  const handleRedo = async () => {
    const canvas = fabricRef.current;
    if (!canvas || historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    isRestoringRef.current = true;
    await canvas.loadFromJSON(JSON.parse(historyRef.current[historyIndexRef.current]));
    canvas.renderAll();
    isRestoringRef.current = false;
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    syncLayers();
  };

  const handleResizeCanvas = (preset) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    setCanvasSize(preset);
    canvas.setDimensions({ width: preset.width, height: preset.height });
    canvas.renderAll();
    pushHistory();
  };

  const addText = (text, options = {}) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = new IText(text, {
      left: canvas.width / 2,
      top: canvas.height / 2,
      originX: 'center',
      originY: 'center',
      fontFamily: options.fontFamily || 'Inter',
      fontSize: options.fontSize || 28,
      fontWeight: options.fontWeight || 'bold',
      fill: options.fill || '#111827',
    });
    canvas.add(obj);
    canvas.setActiveObject(obj);
    canvas.renderAll();
  };

  const addShape = (shapeType) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    let obj = null;
    if (shapeType === 'rect') {
      obj = new Rect({
        left: canvas.width / 2 - 70,
        top: canvas.height / 2 - 45,
        width: 140,
        height: 90,
        fill: '#5b6be1',
        rx: 8,
        ry: 8,
      });
    } else if (shapeType === 'circle') {
      obj = new Circle({
        left: canvas.width / 2 - 45,
        top: canvas.height / 2 - 45,
        radius: 45,
        fill: '#10b981',
      });
    } else if (shapeType === 'triangle') {
      obj = new Triangle({
        left: canvas.width / 2 - 45,
        top: canvas.height / 2 - 45,
        width: 90,
        height: 80,
        fill: '#f59e0b',
      });
    } else if (shapeType === 'line') {
      obj = new Line([60, canvas.height / 2, canvas.width - 60, canvas.height / 2], {
        stroke: '#111827',
        strokeWidth: 4,
      });
    }
    if (obj) {
      canvas.add(obj);
      canvas.setActiveObject(obj);
      canvas.renderAll();
    }
  };

  const addContactFooter = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const barHeight = 54;
    const rect = new Rect({
      left: 0,
      top: canvas.height - barHeight,
      width: canvas.width,
      height: barHeight,
      fill: '#141a23',
    });
    const label = [bizName, contactPerson, mobileNum].filter(Boolean).join('  |  ') || 'Your Business | Contact | +91 00000 00000';
    const txt = new IText(label, {
      left: canvas.width / 2,
      top: canvas.height - barHeight / 2,
      originX: 'center',
      originY: 'center',
      fontSize: 15,
      fontWeight: '600',
      fontFamily: 'Inter',
      fill: '#ffffff',
    });
    canvas.add(rect, txt);
    canvas.setActiveObject(txt);
    canvas.renderAll();
  };

  const applyFrame = (strokeColor, strokeWidth) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const existing = canvas.getObjects().filter((o) => o.customFrame);
    existing.forEach((o) => canvas.remove(o));

    if (strokeWidth > 0) {
      const frame = new Rect({
        left: strokeWidth / 2,
        top: strokeWidth / 2,
        width: canvas.width - strokeWidth,
        height: canvas.height - strokeWidth,
        fill: 'transparent',
        stroke: strokeColor,
        strokeWidth,
        selectable: false,
        evented: false,
        customFrame: true,
      });
      canvas.add(frame);
      canvas.bringObjectToFront(frame);
    }
    canvas.renderAll();
    pushHistory();
  };

  const handleUploadMedia = (e) => {
    const file = e.target.files?.[0];
    if (!file || !fabricRef.current) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const img = await FabricImage.fromURL(String(reader.result));
      const canvas = fabricRef.current;
      const scale = Math.min(220 / img.width, 220 / img.height, 1);
      img.set({
        left: canvas.width / 2,
        top: canvas.height / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
      });
      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.renderAll();
    };
    reader.readAsDataURL(file);
  };

  const applyImageFilter = (type) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!active || active.type !== 'image') return;
    active.filters = [];
    if (type === 'grayscale') active.filters.push(new filters.Grayscale());
    if (type === 'sepia') active.filters.push(new filters.Sepia());
    if (type === 'bright') active.filters.push(new filters.Brightness({ brightness: 0.15 }));
    if (type === 'contrast') active.filters.push(new filters.Contrast({ contrast: 0.2 }));
    active.applyFilters();
    canvas.renderAll();
    pushHistory();
  };

  const ensureFontLoaded = useCallback((fontName, targetObj) => {
    if (!fontName || typeof document === 'undefined' || !document.fonts?.load) return;
    const size = targetObj?.fontSize || 28;
    const style = targetObj?.fontStyle === 'italic' ? 'italic ' : '';
    const weight = targetObj?.fontWeight || '400';

    Promise.allSettled([
      document.fonts.load(`${style}400 ${size}px "${fontName}"`),
      document.fonts.load(`${style}${weight} ${size}px "${fontName}"`),
    ]).then(() => {
      cache.clearFontCache(fontName);
      if (fabricRef.current && targetObj && targetObj.fontFamily === fontName) {
        targetObj.initDimensions();
        targetObj.setCoords();
        fabricRef.current.requestRenderAll();
      }
    });
  }, []);

  const updateSelectedProp = (prop, value) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!active) return;
    active.set(prop, value);
    if (prop === 'fontFamily') {
      active.initDimensions();
      active.setCoords();
    }
    canvas.renderAll();
    pushHistory();
    if (prop === 'fontFamily') {
      ensureFontLoaded(value, active);
    }
  };

  const toggleTextStyle = (style) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!active || active.type !== 'i-text') return;
    if (style === 'bold') {
      active.set('fontWeight', active.fontWeight === 'bold' ? 'normal' : 'bold');
    } else if (style === 'italic') {
      active.set('fontStyle', active.fontStyle === 'italic' ? 'normal' : 'italic');
    } else if (style === 'underline') {
      active.set('underline', !active.underline);
    }
    active.initDimensions();
    active.setCoords();
    canvas.renderAll();
    pushHistory();
    if (style === 'bold' || style === 'italic') {
      ensureFontLoaded(active.fontFamily, active);
    }
  };

  const alignObject = (axis) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!active) return;
    if (axis === 'centerH') canvas.centerObjectH(active);
    if (axis === 'centerV') canvas.centerObjectV(active);
    active.setCoords();
    canvas.renderAll();
    pushHistory();
  };

  const handleDuplicate = async () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!active) return;
    const cloned = await active.clone();
    cloned.set({ left: (active.left || 0) + 20, top: (active.top || 0) + 20 });
    canvas.add(cloned);
    canvas.setActiveObject(cloned);
    canvas.renderAll();
  };

  const handleDeleteSelected = () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!active) return;
    canvas.remove(active);
    canvas.discardActiveObject();
    canvas.renderAll();
    setSelectedObj(null);
  };

  const exportDataUrl = (format = 'png') => {
    const canvas = fabricRef.current;
    if (!canvas) return '';
    canvas.discardActiveObject();
    canvas.renderAll();
    return canvas.toDataURL({ format, quality: 0.95, multiplier: 2 });
  };

  const handleDownload = (format = 'png') => {
    const dataUrl = exportDataUrl(format);
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `${(savedTitle || 'design').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${format}`;
    link.href = dataUrl;
    link.click();
  };

  const handleSave = () => {
    const dataUrl = exportDataUrl('png');
    if (!dataUrl) return;
    onSaveToLibrary?.(savedTitle.trim() || initialTemplate?.title || 'Custom Design', dataUrl);
  };

  const describeLayer = (obj, idx) => {
    if (obj.type === 'i-text') return `Text: ${(obj.text || '').slice(0, 18)}`;
    if (obj.type === 'image') return `Image Layer #${idx + 1}`;
    return `Shape (${obj.type})`;
  };

  return (
    <div className="studio-shell">
      <div className="studio-topbar">
        <div className="studio-topbar-left">
          <button type="button" className="studio-back-btn" onClick={onBack}>
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>

          <input
            type="text"
            className="studio-title-input"
            placeholder="Enter design title..."
            value={savedTitle}
            onChange={(e) => setSavedTitle(e.target.value)}
          />

          <button type="button" className="studio-back-btn" onClick={handleUndo} disabled={!canUndo} title="Undo (Ctrl+Z)">
            <Undo2 size={14} />
          </button>
          <button type="button" className="studio-back-btn" onClick={handleRedo} disabled={!canRedo} title="Redo (Ctrl+Y)">
            <Redo2 size={14} />
          </button>

          <span className="studio-size-badge">
            {canvasSize.width}×{canvasSize.height} px
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline"
            style={{ height: 34, background: '#fff' }}
            onClick={() =>
              window.open(`https://wa.me/?text=${encodeURIComponent(savedTitle)}`, '_blank', 'noopener,noreferrer')
            }
          >
            <Share2 size={14} />
            <span>Share as Image</span>
          </button>
          <button
            type="button"
            className="btn btn-outline"
            style={{ height: 34, background: '#fff' }}
            onClick={() => handleDownload('png')}
          >
            <Download size={14} />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ height: 34 }}
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={14} />
            <span>{saving ? 'Saving...' : 'Save to Template Library'}</span>
          </button>
        </div>
      </div>

      <div className="studio-body">
        <div className="studio-rail">
          {[
            { key: 'templates', label: 'Templates', icon: LayoutGrid },
            { key: 'library', label: 'Library', icon: ImageIcon },
            { key: 'text', label: 'Text', icon: Type },
            { key: 'media', label: 'Media', icon: Upload },
            { key: 'tools', label: 'Tools', icon: Wrench },
            { key: 'frames', label: 'Frames', icon: Frame },
            { key: 'layers', label: 'Layers', icon: Layers },
            { key: 'setting', label: 'Setting', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                className={`studio-rail-btn ${railTab === item.key ? 'active' : ''}`}
                onClick={() => setRailTab(item.key)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="studio-panel">
          {railTab === 'templates' && (
            <>
              <div className="studio-panel-title">Post Media Templates</div>
              <div className="studio-tool-grid">
                {templates
                  .filter((t) => t.content_type === 'image')
                  .map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      className="studio-tool-card"
                      style={{ padding: 0, overflow: 'hidden' }}
                      onClick={() => loadTemplateOntoCanvas(tpl)}
                    >
                      <img
                        src={tpl.image_path}
                        alt={tpl.title}
                        style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', display: 'block' }}
                      />
                    </button>
                  ))}
              </div>
            </>
          )}

          {railTab === 'library' && (
            <>
              <div className="studio-panel-title">Your Saved Library</div>
              {libraryItems.length === 0 ? (
                <p style={{ fontSize: 12, color: '#94a3b8' }}>No saved images yet.</p>
              ) : (
                <div className="studio-tool-grid">
                  {libraryItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="studio-tool-card"
                      style={{ padding: 0, overflow: 'hidden' }}
                      onClick={() => loadTemplateOntoCanvas(item)}
                    >
                      <img
                        src={item.image_path}
                        alt={item.title}
                        style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', display: 'block' }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {railTab === 'text' && (
            <>
              <div className="studio-panel-title">Add &amp; Style Text</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => addText('Add a Heading', { fontSize: 34, fontWeight: 'bold' })}
                >
                  + Add Heading
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ background: '#0f141c', color: '#fff', borderColor: '#2d3748' }}
                  onClick={() => addText('Add a Subheading', { fontSize: 22, fontWeight: '600' })}
                >
                  + Add Subheading
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ background: '#0f141c', color: '#cbd5e1', borderColor: '#2d3748' }}
                  onClick={() => addText('Add body text here', { fontSize: 16, fontWeight: 'normal' })}
                >
                  + Add Body Text
                </button>
              </div>
              <p style={{ fontSize: 11.5, color: '#94a3b8', lineHeight: 1.5 }}>
                Shortcuts: Double-click text to edit · <strong>Ctrl+Z</strong> Undo · <strong>Ctrl+D</strong> Duplicate · <strong>Del</strong> Delete.
              </p>
            </>
          )}

          {railTab === 'media' && (
            <>
              <div className="studio-panel-title">Upload Logo / Photo</div>
              <div className="form-group">
                <label className="form-label">Add Image to Canvas</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-input"
                  style={{ paddingTop: 6 }}
                  placeholder="Choose image or logo"
                  onChange={handleUploadMedia}
                />
              </div>
            </>
          )}

          {railTab === 'tools' && (
            <>
              <div className="studio-panel-title">Shapes &amp; Contact Bar</div>
              <div className="studio-tool-grid" style={{ marginBottom: 18 }}>
                <button type="button" className="studio-tool-card" onClick={() => addShape('rect')}>
                  <Square size={18} />
                  <span>Rectangle</span>
                </button>
                <button type="button" className="studio-tool-card" onClick={() => addShape('circle')}>
                  <CircleIcon size={18} />
                  <span>Circle</span>
                </button>
                <button type="button" className="studio-tool-card" onClick={() => addShape('triangle')}>
                  <TriangleIcon size={18} />
                  <span>Triangle</span>
                </button>
                <button type="button" className="studio-tool-card" onClick={() => addShape('line')}>
                  <Minus size={18} />
                  <span>Line</span>
                </button>
              </div>

              <div className="studio-panel-title">Add Contact Footer</div>
              <div className="form-group">
                <label className="form-label">Business Name</label>
                <input className="form-input" placeholder="e.g. Sargi Boutique" value={bizName} onChange={(e) => setBizName(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Person</label>
                <input className="form-input" placeholder="e.g. Abhay" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input className="form-input" placeholder="e.g. +91 84399 92660" value={mobileNum} onChange={(e) => setMobileNum(e.target.value)} />
              </div>
              <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={addContactFooter}>
                + Insert Contact Strip
              </button>
            </>
          )}

          {railTab === 'frames' && (
            <>
              <div className="studio-panel-title">Border Frames</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button type="button" className="btn btn-ghost" style={{ background: '#0f141c', color: '#fff', borderColor: '#2d3748' }} onClick={() => applyFrame('transparent', 0)}>No Frame</button>
                <button type="button" className="btn btn-ghost" style={{ background: '#0f141c', color: '#fff', borderColor: '#2d3748' }} onClick={() => applyFrame('#ffffff', 18)}>Clean White Frame</button>
                <button type="button" className="btn btn-ghost" style={{ background: '#0f141c', color: '#fff', borderColor: '#2d3748' }} onClick={() => applyFrame('#5b6be1', 16)}>Indigo Brand Frame</button>
                <button type="button" className="btn btn-ghost" style={{ background: '#0f141c', color: '#fff', borderColor: '#2d3748' }} onClick={() => applyFrame('#d97706', 14)}>Gold Accent Frame</button>
                <button type="button" className="btn btn-ghost" style={{ background: '#0f141c', color: '#fff', borderColor: '#2d3748' }} onClick={() => applyFrame('#0f172a', 18)}>Dark Classic Frame</button>
              </div>
            </>
          )}

          {railTab === 'layers' && (
            <>
              <div className="studio-panel-title">Layers ({layers.length})</div>
              {layers.length === 0 ? (
                <p style={{ fontSize: 12, color: '#94a3b8' }}>Canvas is empty.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {layers.map((obj, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        fabricRef.current?.setActiveObject(obj);
                        fabricRef.current?.renderAll();
                        setSelectedObj(obj);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        padding: '8px 10px',
                        borderRadius: 6,
                        background: selectedObj === obj ? 'rgba(91, 107, 225, 0.25)' : '#0f141c',
                        border: `1px solid ${selectedObj === obj ? 'var(--primary)' : '#2a3444'}`,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {describeLayer(obj, idx)}
                      </span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            obj.set('visible', !obj.visible);
                            fabricRef.current?.renderAll();
                            syncLayers();
                          }}
                          style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 2 }}
                          title="Toggle Visibility"
                        >
                          {obj.visible === false ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const locked = !obj.lockMovementX;
                            obj.set({
                              lockMovementX: locked,
                              lockMovementY: locked,
                              selectable: !locked,
                            });
                            fabricRef.current?.renderAll();
                            syncLayers();
                          }}
                          style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 2 }}
                          title="Lock / Unlock"
                        >
                          {obj.lockMovementX ? <Lock size={13} /> : <Unlock size={13} />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {railTab === 'setting' && (
            <>
              <div className="studio-panel-title">Canvas &amp; Image Filters</div>
              <div className="form-group">
                <label className="form-label">Canvas Size</label>
                <select
                  className="form-select"
                  value={`${canvasSize.width}x${canvasSize.height}`}
                  onChange={(e) => {
                    const found = CANVAS_PRESETS.find((p) => `${p.width}x${p.height}` === e.target.value);
                    if (found) handleResizeCanvas(found);
                  }}
                >
                  <option value="" disabled>Select canvas size</option>
                  {CANVAS_PRESETS.map((p) => (
                    <option key={p.label} value={`${p.width}x${p.height}`}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Background Color</label>
                <input
                  type="color"
                  className="form-input"
                  value={bgColor}
                  onChange={(e) => {
                    setBgColor(e.target.value);
                    if (fabricRef.current) {
                      fabricRef.current.backgroundColor = e.target.value;
                      fabricRef.current.renderAll();
                      pushHistory();
                    }
                  }}
                />
              </div>

              <div className="studio-panel-title" style={{ marginTop: 18 }}>Selected Image Filter</div>
              <div className="studio-tool-grid" style={{ marginBottom: 14 }}>
                <button type="button" className="studio-tool-card" onClick={() => applyImageFilter('none')}>Normal</button>
                <button type="button" className="studio-tool-card" onClick={() => applyImageFilter('bright')}>Brighten</button>
                <button type="button" className="studio-tool-card" onClick={() => applyImageFilter('contrast')}>Contrast</button>
                <button type="button" className="studio-tool-card" onClick={() => applyImageFilter('grayscale')}>Grayscale</button>
                <button type="button" className="studio-tool-card" onClick={() => applyImageFilter('sepia')}>Sepia</button>
              </div>

              <button
                type="button"
                className="btn btn-outline"
                style={{ width: '100%', marginBottom: 8, background: '#0f141c', color: '#fff', borderColor: '#2d3748' }}
                onClick={() => handleDownload('jpeg')}
              >
                <Download size={14} />
                <span>Export as JPG</span>
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                style={{ width: '100%', background: '#0f141c', color: '#f87171', borderColor: '#3f2229' }}
                onClick={() => {
                  if (fabricRef.current) {
                    fabricRef.current.clear();
                    fabricRef.current.backgroundColor = '#ffffff';
                    fabricRef.current.renderAll();
                    pushHistory();
                  }
                }}
              >
                <RotateCcw size={14} />
                <span>Clear Canvas</span>
              </button>
            </>
          )}
        </div>

        <div className="studio-workspace">
          <div className="studio-object-toolbar">
            {selectedObj ? (
              <>
                {selectedObj.type === 'i-text' && (
                  <>
                    <select
                      className="form-select"
                      style={{ height: 28, width: 158, fontSize: 12, padding: '0 6px' }}
                      value={fontFamily}
                      onChange={(e) => {
                        setFontFamily(e.target.value);
                        updateSelectedProp('fontFamily', e.target.value);
                      }}
                    >
                      <option value="" disabled>Font</option>
                      {FONT_GROUPS.map((group) => (
                        <optgroup key={group.label} label={group.label}>
                          {group.fonts.map((font) => (
                            <option
                              key={font.value}
                              value={font.value}
                              style={{ fontFamily: font.value }}
                            >
                              {font.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="Size"
                      style={{ height: 28, width: 58, fontSize: 12, padding: '0 6px' }}
                      value={fontSize}
                      onChange={(e) => {
                        const sz = Number(e.target.value || 16);
                        setFontSize(sz);
                        updateSelectedProp('fontSize', sz);
                      }}
                    />
                    <button type="button" className="studio-obj-btn" onClick={() => toggleTextStyle('bold')} title="Bold">
                      <Bold size={13} />
                    </button>
                    <button type="button" className="studio-obj-btn" onClick={() => toggleTextStyle('italic')} title="Italic">
                      <Italic size={13} />
                    </button>
                    <button type="button" className="studio-obj-btn" onClick={() => toggleTextStyle('underline')} title="Underline">
                      <Underline size={13} />
                    </button>
                    <button type="button" className="studio-obj-btn" onClick={() => updateSelectedProp('textAlign', 'left')} title="Align Text Left">
                      <AlignLeft size={13} />
                    </button>
                    <button type="button" className="studio-obj-btn" onClick={() => updateSelectedProp('textAlign', 'center')} title="Align Text Center">
                      <AlignCenter size={13} />
                    </button>
                    <button type="button" className="studio-obj-btn" onClick={() => updateSelectedProp('textAlign', 'right')} title="Align Text Right">
                      <AlignRight size={13} />
                    </button>
                  </>
                )}

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                  <span>Color</span>
                  <input
                    type="color"
                    value={objColor}
                    onChange={(e) => {
                      setObjColor(e.target.value);
                      updateSelectedProp('fill', e.target.value);
                    }}
                    style={{ width: 24, height: 24, border: 'none', background: 'none', cursor: 'pointer' }}
                  />
                </label>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                  <span>Opacity</span>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={objOpacity}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setObjOpacity(val);
                      updateSelectedProp('opacity', val);
                    }}
                    style={{ width: 64 }}
                  />
                </label>

                <button type="button" className="studio-obj-btn" onClick={() => alignObject('centerH')} title="Center Horizontally">
                  <AlignHorizontalJustifyCenter size={13} />
                </button>
                <button type="button" className="studio-obj-btn" onClick={() => alignObject('centerV')} title="Center Vertically">
                  <AlignVerticalJustifyCenter size={13} />
                </button>
                <button type="button" className="studio-obj-btn" onClick={() => updateSelectedProp('flipX', !selectedObj.flipX)} title="Flip Horizontal">
                  <FlipHorizontal size={13} />
                </button>
                <button type="button" className="studio-obj-btn" onClick={() => updateSelectedProp('flipY', !selectedObj.flipY)} title="Flip Vertical">
                  <FlipVertical size={13} />
                </button>
                <button
                  type="button"
                  className="studio-obj-btn"
                  onClick={() => {
                    fabricRef.current?.bringObjectForward(selectedObj);
                    fabricRef.current?.renderAll();
                    syncLayers();
                  }}
                  title="Bring Forward"
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="studio-obj-btn"
                  onClick={() => {
                    fabricRef.current?.sendObjectBackwards(selectedObj);
                    fabricRef.current?.renderAll();
                    syncLayers();
                  }}
                  title="Send Backward"
                >
                  <ArrowDown size={13} />
                </button>
                <button type="button" className="studio-obj-btn" onClick={handleDuplicate} title="Duplicate (Ctrl+D)">
                  <Copy size={13} />
                </button>
                <button type="button" className="studio-obj-btn danger" onClick={handleDeleteSelected} title="Delete">
                  <Trash2 size={13} />
                </button>
              </>
            ) : (
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Click any element on the canvas to move, resize, rotate, flip, align, or double-click text to edit.
              </span>
            )}
          </div>

          <div className="studio-canvas-stage">
            <div className="studio-canvas-frame" style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}>
              <canvas ref={canvasElRef} />
            </div>

            <div className="studio-zoom-bar">
              <button
                type="button"
                className="header-icon-btn"
                style={{ width: 24, height: 24 }}
                onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(1)))}
              >
                <ZoomOut size={14} />
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                className="header-icon-btn"
                style={{ width: 24, height: 24 }}
                onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(1)))}
              >
                <ZoomIn size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
